import {newGame,normalizeGame,preview,applyMove,chooseComMove,legalMoves,getCard,display,resign,swapMove,ACHIEVEMENTS,OFFERINGS,AWAKENING_EFFECTS,awakeningRoutes,routeLabel,occupiedSlots,formulaLoad,SHORT_THRESHOLD} from './engine.js?v=0.64';
import {FUNCTION_CARDS,LIMIT_CARDS,CONSTANTS,SCALES,MAX_DIMENSION,integralIntervals,integralInterval,POWERS,AFFINE_SCALES,AFFINE_SHIFTS,SCALARS,EVALUATION_POINTS,SIGMA_MODES,LIMIT_TYPES,INTEGRAL_MODES,cardModeOptions} from './cards.js?v=0.62';
import {toLatex,cardLatex,mathMarkup,escapeText as esc} from './latex.js?v=0.62';
import {previewVariants} from './formula-preview.js?v=0.61';
import {rune,sealMarkup,logRune} from './sigil.js?v=0.61';
import {fitMath} from './fit-math.js?v=0.61';
import {transitionBoard,animationMarkup} from './seal-animation.js?v=0.32';
import {awakenedArt} from './awakening-art.js?v=0.61';
import {feedbackEnglish} from './operation-feedback.js?v=0.64';
import {researchOptions,complexOptions,pathOptions} from './special-values.js?v=0.61';
const $=id=>document.getElementById(id);
const formula=e=>mathMarkup(toLatex(e),display(e));
const basisFormula=e=>mathMarkup('\\displaystyle '+toLatex(e),display(e));
const card=id=>mathMarkup(cardLatex(id),getCard(id).label);
const name=o=>o===1?'C':'P';
const fresh=()=>({cardIndex:-1,owner:null,target:null,partnerIndex:-1,otherTarget:null,a:0.5,b:0,power:2,point:1,sigma:'sum',integral:'indef',limitType:'LIM_PLUS',diffSign:-1,interval:null,C:0,side:'two',direction:'basisOverCard',operands:[],offering:null,offeringOp:'LIM_PLUS',research:'mellin',complexOp:'conjugate',path:'lineReal',n:2});
let game,selection=fresh(),thinking=false,gameSerial=0,comWorker=null,comScene=null,lastScene=null,message=null,cached=null,swapSelection=null;
let sealTransitions=[[],[]],hintSnapshot=null,awakeningCueTimer=null;
const motionAllowed=()=>!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
function recordSealChanges(move,result){
 if(move.owner==null||move.pass||move.discard||!result?.ok||!motionAllowed())return;
 for(const owner of [0,1]){if(owner!==move.owner&&!result.effect?.removedByOwner?.[owner]?.length)continue;sealTransitions[owner]=transitionBoard(game.boards[owner],result.state.boards[owner],result.effect?.removedByOwner?.[owner]||(owner===move.owner?result.effect?.removed||[]:[]),sealTransitions[owner]);}
}
function sealArt(e,owner,index){
 const transition=sealTransitions[owner][index];
 const animation=motionAllowed()?animationMarkup(transition):'';
 if(!animation)sealTransitions[owner][index]=null;
 return '<span class="seal-art'+(animation?' tracing':'')+'">'+animation+sealMarkup(e,'board-'+owner+'-'+index)+'</span>';
}
const playerActive=()=>game.turn===0&&!game.finished&&!thinking;
const currentCard=()=>selection.offering?getCard(AWAKENING_EFFECTS[selection.offering].op):selection.cardIndex>=0?getCard(game.hands[0][selection.cardIndex]):null;
const lockedCard=c=>!!game.pending&&(c?.kind==='function'||game.pending.phase==='chain'&&c?.kind==='global');
const isBinary=()=>currentCard()?.kind==='binary'||currentCard()?.kind==='boardBinary'&&selection.owner===0&&selection.operands.length===1;
function currentMove(){
 if(swapSelection!==null)return null;
 const c=currentCard();if(!c||selection.owner===null)return null;
 if(!['function','global'].includes(c.kind)&&selection.target===null)return null;
 if(['binary','boardBinary'].includes(c.kind)&&selection.operands.length!==2)return null;
 return {cardIndex:selection.cardIndex,owner:selection.owner,target:['function','global'].includes(c.kind)?null:selection.target,partnerIndex:selection.partnerIndex,otherTarget:selection.otherTarget,a:selection.a,b:selection.b,power:selection.power,point:selection.point,sigma:selection.sigma,integral:selection.integral,limitType:selection.limitType,diffSign:selection.diffSign,interval:selection.interval,C:selection.C,side:selection.side,direction:selection.direction,offering:selection.offering,offeringOp:selection.offeringOp,research:selection.research,complexOp:selection.complexOp,path:selection.path,n:selection.n};
}
function resultFor(move){if(!move)return null;const key=JSON.stringify(move);if(cached?.game===game&&cached.key===key)return cached.result;const result=preview(game,move);cached={game,key,result};return result;}
function save(){try{localStorage.setItem('basis-duel-grimoire-v14',JSON.stringify(game));}catch{}}
function load(){try{const s=JSON.parse(localStorage.getItem('basis-duel-grimoire-v14')||localStorage.getItem('basis-duel-save-v14'));if(s&&s.version===14&&s.boards?.length===2&&Array.isArray(s.hands)&&Array.isArray(s.deck)&&s.hands.every((h,i)=>h.length+(s.pending&&i===s.turn?(s.pending.spent?.length||0):0)===8))return normalizeGame(s);}catch{}return null;}
function start(){clearAwakeningCue();hintSnapshot=null;gameSerial++;sealTransitions=[[],[]];if(comWorker){comWorker.terminate();comWorker=null;}thinking=false;comScene=null;lastScene=null;selection=fresh();swapSelection=null;message=null;cached=null;game=newGame({extended:$('extended').checked,difficulty:$('difficulty').value});save();render();}
function isFieldCard(c){return c&&['function','global'].includes(c.kind);}
function awakenedSlots(owner){
 const ids=game.awakened?.[owner]||[];
 return ids.map((id,i)=>'<button type="button" class="basis awakened-seal '+(owner===0&&selection.offering===id?'selected ':'')+(comScene?.stage>=2&&comScene.state.turn===owner&&comScene.move.offering===id?'com-target':'')+'" data-awakened="'+id+'" data-awakened-owner="'+owner+'" aria-label="'+esc(ACHIEVEMENTS[id].name)+' · '+esc(AWAKENING_EFFECTS[id].description)+'（枠を1個占有）" '+(thinking?'disabled':'')+'><span class="seal-art">'+awakenedArt(id)+'</span><span class="basis-equation awakened-caption"><span class="card-ink">'+mathMarkup(ACHIEVEMENTS[id].latex,ACHIEVEMENTS[id].name)+'</span></span><span class="seal-index">'+String(game.boards[owner].length+i+1).padStart(2,'0')+'</span></button>').join('');
}
function fieldMarkup(owner){
 const board=game.boards[owner],c=currentCard(),active=playerActive(),fieldMode=active&&isFieldCard(c),slots=occupiedSlots(game,owner);
 const result=active?resultFor(currentMove()):comScene?.stage>=2?comScene.result:null;
 const shorted=new Set((result?.effect?.shorts||[]).filter(f=>f.owner===owner).map(f=>f.index));
 const back=result?.effect?.backlash;
 const failed=new Set((result?.failures||result?.effect?.failures||[]).filter(f=>f.owner===owner).map(f=>f.index));
 const marked=comScene?.stage>=2&&comScene.move?.owner===owner;
 const selected=i=>active&&(selection.owner===owner&&(selection.target===i||selection.otherTarget===i)||game.pending?.phase==='chain'&&game.pending.owner===owner&&game.pending.target===i)||marked&&(comScene.move?.target===i||comScene.move?.otherTarget===i);
 return '<div class="field-head"><div class="person"><div class="avatar">'+name(owner)+'</div><div class="dimension"><strong>'+board.length+'</strong><span>'+rune('RANK')+'</span><span class="slot-count" aria-label="使用枠 '+slots+' / '+MAX_DIMENSION+'">'+slots+'/'+MAX_DIMENSION+' '+rune('SEALS')+'</span></div></div>'+(fieldMode?'<button class="field-pick" data-field="'+owner+'" type="button" aria-label="Select entire field">◎ '+rune('FIELD')+'</button>':'')+'</div><div class="bases '+(marked&&comScene.move.target==null?'com-field-target':'')+'" style="--basis-count:'+Math.max(1,slots)+'">'+(slots?board.map((e,i)=>'<button type="button" class="basis '+(selected(i)?'selected ':'')+(marked&&(comScene.move.target===i||comScene.move.otherTarget===i)?'com-target ':'')+(active&&c&&!fieldMode?'target-ready ':'')+(failed.has(i)?'basis-invalid ':'')+(shorted.has(i)||back?.owner===owner&&back.index===i?'basis-short ':'')+'" data-owner="'+owner+'" data-index="'+i+'" aria-label="'+name(owner)+' '+(i+1)+' '+esc(display(e))+'" '+(thinking?'disabled':'')+'>'+sealArt(e,owner,i)+'<span class="basis-equation" data-previews="'+esc(JSON.stringify(previewVariants(e)))+'"><span class="card-ink">'+basisFormula(e)+'</span></span><span class="seal-index">'+(active&&c?.kind==='boardBinary'&&selection.owner===owner&&selection.target===i?'Ⅰ':active&&c?.kind==='boardBinary'&&selection.owner===owner&&selection.otherTarget===i?'Ⅱ':String(i+1).padStart(2,'0'))+' · '+formulaLoad(e)+'/'+SHORT_THRESHOLD+'</span>'+(shorted.has(i)||back?.owner===owner&&back.index===i?'<span class="basis-error-mark" aria-label="Short circuit">ϟ</span>':failed.has(i)?'<span class="basis-error-mark" aria-label="Invalid">×</span>':'')+'</button>').join('')+awakenedSlots(owner):'<div class="basis-empty" aria-label="Field destroyed">◇ '+rune('VOID')+'</div>')+'</div>';
}
function handMarkup(){return game.hands[0].map((id,i)=>{const c=getCard(id),material=isBinary()&&i!==selection.cardIndex&&FUNCTION_CARDS.includes(id),order=selection.operands.findIndex(z=>z.kind==='hand'&&z.index===i);return '<button type="button" '+(playerActive()&&(!lockedCard(c)||material)&&!(swapSelection!==null&&LIMIT_CARDS.includes(id))?'':'disabled')+' class="card '+esc(c.kind)+' '+(c.expansion?'expansion ':'')+(c.complex?'complex-card ':'')+(swapSelection!==null?(swapSelection.includes(i)?'selected swap-selected'+(LIMIT_CARDS.includes(id)?' swap-required':''):''):(selection.cardIndex===i||order>=0?'selected':''))+' '+(material?'operand-choice':'')+'" data-card="'+i+'" aria-label="'+esc(id)+'"><span class="card-type">'+(c.kind==='function'?'◇':c.kind==='global'?'◎':'✧')+'</span><span class="card-symbol"><span class="card-ink">'+card(id)+'</span></span><span class="card-number">'+(order>=0?order+1:String(i+1).padStart(2,'0'))+'</span></button>';}).join('');}
function operandsHtml(state,move){if(move.pass)return rune('END');const id=move.offering?move.offeringOp:state.hands[state.turn][move.cardIndex],c=getCard(id);if(move.discard)return (move.cardIndices??[move.cardIndex]).map(i=>card(state.hands[state.turn][i])).join(' / ');if(move.offering)return card(id)+' → '+(isFieldCard(c)?name(move.owner)+' ◎':formula(state.boards[move.owner][move.target]));if(c.kind==='complexOp'||c.kind==='pathIntegral')return esc(rune((c.kind==='complexOp'?complexOptions:pathOptions).find(v=>v[0]===(c.kind==='complexOp'?move.complexOp:move.path))?.[1]||c.label))+' → '+formula(state.boards[move.owner][move.target]);if(c.kind==='research')return esc(rune(researchOptions.find(v=>v[0]===move.research)?.[1]||'RESEARCH'))+' → '+formula(state.boards[move.owner][move.target]);if(c.kind==='boardBinary')return formula(state.boards[move.owner][move.target])+' <span class="op-sign">'+card(id)+'</span> '+(Number.isInteger(move.partnerIndex)&&move.partnerIndex>=0?card(state.hands[state.turn][move.partnerIndex]):formula(state.boards[move.owner][move.otherTarget]));if(['power','affine','scalar','evaluate','sigma','integral','limit'].includes(c.kind))return esc(routeLabel({id,opts:{...move,...c.fixed}}))+' → '+formula(state.boards[move.owner][move.target]);if(c.kind==='interval'){const opt=integralInterval(id,move.interval);return mathMarkup(opt.latex,opt.label)+' → '+formula(state.boards[move.owner][move.target]);}if(c.kind==='diffSign')return mathMarkup(move.diffSign===1?'D+1':'D-1')+' → '+formula(state.boards[move.owner][move.target]);if(c.kind==='scale')return card(id)+' ('+(move.a===0.5?'1/2':move.a)+') → '+formula(state.boards[move.owner][move.target]);if(c.kind==='binary'){const a=formula(state.boards[move.owner][move.target]),b=card(state.hands[state.turn][move.partnerIndex]);return (move.direction==='cardOverBasis'?b:a)+' <span class="op-sign">'+card(id)+'</span> '+(move.direction==='cardOverBasis'?a:b);}if(isFieldCard(c))return card(id)+' → '+name(move.owner)+' ◎';return card(id)+' → '+formula(state.boards[move.owner][move.target]);}
function binarySelectionHtml(){const c=currentCard(),vals=selection.operands.map(z=>z.kind==='hand'?card(game.hands[0][z.index]):formula(game.boards[z.owner][z.index]));return (vals[0]||'<span class="operand-slot">Ⅰ</span>')+' <span class="op-sign">'+card(c.id)+'</span> '+(vals[1]||'<span class="operand-slot">Ⅱ</span>');}
function showFormula(owner,index){const e=game.boards[owner]?.[index];if(!e)return;const p=playerActive()&&owner===0&&!currentCard()&&swapSelection===null?preview(game,{normalize:true,owner,target:index}):null;$('formula-title').textContent=name(owner)+' · '+String(index+1).padStart(2,'0');$('formula-body').innerHTML='<div class="inspect-seal">'+sealMarkup(e,'inspect')+'</div><div class="inspect-equation">' +basisFormula(e)+'</div><div class="load-inspect">'+rune('LOAD')+' '+formulaLoad(e)+' / '+SHORT_THRESHOLD+'</div>'+(p?.reason==='Normalization would overload this seal.'?'<div class="failure-reason">'+esc(rune(p.reason))+'</div>':'')+(p?.ok?'<button type="button" class="normalize-basis" data-normalize-basis="'+index+'">係数 → 1 <span>'+basisFormula(p.effect.result[0])+'</span><small>手札・ターン消費なし</small></button>':'');$('formula-dialog').showModal();}
function genericSelect(key,label,items){
 return '<div class="input-group param-group"><span>'+esc(label)+'</span><div class="param-choices">'+items.map(([id,name])=>'<button type="button" data-param="'+key+'" data-value="'+esc(String(id))+'" aria-pressed="'+(selection[key]===id)+'" class="param-chip '+(selection[key]===id?'active':'')+'">'+esc(String(name))+'</button>').join('')+'</div></div>';
}
const numericOptions=values=>values.map(v=>[v,v===.5?'1/2':v===-.5?'−1/2':v===Math.PI?'π':v==='-i'?'−i':v==='unit'?'係数 → 1':String(v)]);
function optionsHtml(c){let s='';
 if(c.kind==='power')s+=genericSelect('power','a',numericOptions(POWERS));
 if(c.kind==='affine')s+=genericSelect('a','a',numericOptions(AFFINE_SCALES))+genericSelect('b','b',numericOptions(AFFINE_SHIFTS));
 if(c.kind==='scalar')s+=genericSelect('a','a',numericOptions(SCALARS));
 if(c.kind==='evaluate')s+=genericSelect('point','x =',numericOptions(EVALUATION_POINTS));
 if(c.kind==='sigma'&&!c.fixed)s+=genericSelect('sigma','Σ',SIGMA_MODES);
 if(c.kind==='limit'&&!c.fixed){if(!c.modes)s+=genericSelect('limitType','lim',LIMIT_TYPES);if(selection.limitType==='LIM_ZERO')s+=genericSelect('side','0', [['two','0'],['plus','0⁺'],['minus','0⁻']]);}
 if(c.kind==='integral'){if(!c.fixed)s+=genericSelect('integral','∫',c.modes?INTEGRAL_MODES.filter(([id])=>c.modes.some(o=>o.integral===id)):INTEGRAL_MODES);if((c.fixed?.integral||selection.integral)==='indef')s+=genericSelect('C','C',numericOptions(CONSTANTS));}

 if(selection.offering)s+='<div class="notice-detail">'+esc(AWAKENING_EFFECTS[selection.offering].description)+' · 覚醒魔法陣のみ消費</div>';
 if(c.kind==='complexOp')s+=genericSelect('complexOp','ℂ',complexOptions);
 if(c.kind==='pathIntegral')s+=genericSelect('path','∫',pathOptions);
 if(c.kind==='research')s+=genericSelect('research','ℛ',researchOptions);
 if(c.kind==='diffSign')s+=genericSelect('diffSign','D',[[-1,'−1'],[1,'+1']]);
 if(c.kind==='interval')s+=genericSelect('interval','∫',integralIntervals(c.id).map(v=>[v.id,v.label]));
 if(c.kind==='scale')s+=genericSelect('a','a',numericOptions(SCALES));
 if(c.kind==='constant')s+=genericSelect('C','C',numericOptions(CONSTANTS.filter(v=>!['PLUS_C','CONST_ADD'].includes(c.id)||v!==0)));
 if(c.kind==='limitZero')s+=genericSelect('side','x →',[['two','0'],['plus','0⁺'],['minus','0⁻']]);
 return s;
}
function shortMarkup(effect){const rows=[...(effect?.shorts||[]).map(z=>({...z,back:false})),...(effect?.backlash?[{...effect.backlash,back:true}]:[])];return rows.length?'<div class="short-report">'+rows.map(z=>'<div class="short-row"><strong>'+esc(rune(z.back?'BACKLASH':'SHORT CIRCUIT'))+' · '+name(z.owner)+' '+String(z.index+1).padStart(2,'0')+'</strong><span>'+(!z.back?z.before+' → ':'')+z.load+'/'+SHORT_THRESHOLD+'</span></div>').join('')+'</div>':'';}
function effectHtml(result){if(result?.effect?.awakening)return '<div class="awakening-result">'+awakenedArt(result.effect.awakening)+'</div>';const list=result?.effect?.result;if(!list?.length)return '';const removed=result.effect.erased||0;return '<div class="effect-formula"><span>→</span> '+list.map(formula).join(' , ')+(removed?' <small class="break-count">✦ −'+removed+'</small>':'')+(result.effect.skipped?.length?' <small class="break-count">'+rune('UNRESOLVED')+' '+result.effect.skipped.length+'</small>':'')+'</div>'+shortMarkup(result.effect)+failureMarkup(result.effect.failures);}
function ritualPreview(state,move,result){
 if(!move||move.target==null||!result?.ok||!result.effect?.result?.length)return '';
 const before=state.boards[move.owner]?.[move.target],after=result.effect.result[0];
 if(!before||!after)return '';
 if(result.effect.awakening)return '<div class="ritual-preview"><div class="ritual-seal">'+sealMarkup(before,'rite-before')+'</div><span class="ritual-arrow">→</span><div class="ritual-seal">'+awakenedArt(result.effect.awakening)+'</div></div>';
 const broken=result.effect.removed?.includes(move.target);
 return '<div class="ritual-preview"><div class="ritual-seal">'+sealMarkup(before,'rite-before')+'</div><span class="ritual-arrow">→</span><div class="ritual-seal '+(broken?'preview-broken':'')+'">'+(broken?'<svg viewBox="-84 -84 168 168" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M-12 -76A77 77 0 0 0 -74 21M-64 42A77 77 0 0 0 12 76M34 68A77 77 0 0 0 77 -7M71 -29A77 77 0 0 0 12 -76"/><path d="M-9 -73L5 -20 -10 0 13 23 -6 73M-70 21L-20 8 0 -8 27 8 74 -9"/></g><text x="0" y="6" text-anchor="middle" fill="currentColor" font-size="20">◇</text></svg>':sealMarkup(after,'rite-after'))+'</div></div>';
}
function ritualResult(state,move,result){
 const preview=ritualPreview(state,move,result);
 return '<div class="ritual-result'+(preview?' has-seals':'')+'">'+preview+'<div class="effect-summary">'+effectHtml(result)+'<div class="delta">'+deltaText(result)+'</div></div></div>';
}
function deltaText(result){return 'P '+(result.delta[0]>0?'+':'')+result.delta[0]+' / C '+(result.delta[1]>0?'+':'')+result.delta[1];}
function actionButton(id,icon,label,primary=false,disabled=false){return '<button id="'+id+'" class="'+(primary?'act-button':'hint-button')+'" type="button" aria-label="'+label+'" '+(disabled?'disabled':'')+'><span class="button-icon">'+icon+'</span><span class="button-rune">'+rune(label)+'</span></button>';}
function errorRune(s){return rune(/積分/.test(s)?'INTEGRAL':/極限|収束|発散/.test(s)?'LIMIT':/同じ|対象/.test(s)?'TARGET':/定義|分母|ゼロ/.test(s)?'DOMAIN':/合法手/.test(s)?'NO RITE':'INVALID');}
function failureMarkup(failures=[]){return failures.length?'<div class="basis-failures">'+failures.map(f=>'<div class="basis-failure"><strong>'+name(f.owner)+' · '+String(f.index+1).padStart(2,'0')+' — '+esc(rune(f.stage.includes('2階')?'SECOND DERIVATIVE':f.stage.includes('微分')?'DERIVATIVE':f.stage.includes('覚醒')?'AWAKENING':'RESULT'))+'</strong><div class="failure-equation">'+formula(f.expr)+'</div><div class="failure-reason">'+esc(rune(feedbackEnglish(f.reason)))+'</div></div>').join('')+'</div>':'';}
function feedbackMarkup(feedback){
 if(!feedback?.text)return '';
 const english=feedbackEnglish(feedback.text),error=feedback.kind==='error';
 return '<div class="preview '+(error?'invalid':'notice')+'" role="status" aria-live="polite" lang="en" aria-label="'+esc(english)+'">'+(error?'<span class="error-kind" aria-hidden="true">⊘ '+errorRune(feedback.text)+'</span>':'')+'<span class="'+(error?'error-detail':'notice-detail')+'" aria-hidden="true">'+esc(rune(english))+'</span>'+(error?failureMarkup(feedback.failures):'')+'</div>';
}
function actionMarkup(){
 if(game.finished)return '<div class="result">'+rune(game.winner===-1?'DRAW':game.winner===0?'VICTORY':'DEFEAT')+'</div><div class="action-buttons">'+actionButton('restart-btn','↻','RENEW',true)+'</div>';
 if(thinking||game.turn===1){const scene=comScene;return '<div class="flow-steps">'+[1,2,3].map(i=>'<span class="'+(scene?.stage>=i?'done':'')+'">'+i+' '+['','◇','◎','✧'][i]+'</span>').join('')+'</div><div class="flow-body"><div class="action-title">'+rune(scene?['','DRAW','MARK','CAST'][scene.stage]:'THINK')+'</div>'+(scene?.stage===3?ritualResult(scene.state,scene.move,scene.result):'')+'</div><div class="action-buttons">'+actionButton('skip-com','»','SKIP',false,!scene)+'</div>';}
 if(swapSelection!==null)return '<div class="flow-steps"><span class="current">↻ '+swapSelection.length+'</span></div><div class="flow-body"><div class="action-title">'+rune('SWAP')+'</div>'+feedbackMarkup(message)+'</div><div class="action-buttons confirm-actions">'+actionButton('cancel-btn','↶','BACK')+actionButton('swap-confirm','↻','SWAP',true,!swapSelection.length)+'</div>';
 const c=currentCard(),move=currentMove(),result=resultFor(move),confirming=!!move;
 const canChain=confirming&&!isFieldCard(c)&&result?.ok&&preview(game,{...move,continue:true}).ok;
 const phase=game.pending?.phase==='chain'?rune('CHAIN')+' '+((game.pending.chainCount||1)+1):game.pending?.phase==='bonus'?rune('BREAK')+' '+(game.pending.bonusCount||1):'';
 const actionLabel=result?.state?.finished?'FINISH':result?.state?.pending?.phase==='bonus'?'BREAK':'CAST';
 const feedback=result?.ok===false?{kind:'error',text:result.reason||'演算を実行できません。',failures:result.failures,complexity:result.complexity}:message;
 const statusHtml=feedbackMarkup(feedback);
 const title=!c?'DRAW':move?'CAST':['binary','boardBinary'].includes(c.kind)?(selection.operands.length?'SECOND':'FIRST'):isFieldCard(c)?'FIELD':'MARK';
 const buttons=confirming?'<div class="action-buttons confirm-actions" data-count="'+(canChain?3:2)+'">'+actionButton('cancel-btn','↶','BACK')+(canChain?actionButton('chain-btn','⛓','CHAIN'):'')+actionButton('act-btn','✧',actionLabel,true,!result?.ok)+'</div>':'<div class="action-buttons">'+actionButton('hint-btn','✦','HINT')+actionButton('route-btn','⟡','ROUTE')+(game.pending?actionButton('pass-btn','»','END'):actionButton('swap-btn','↻','SWAP',false,!game.deck.length))+(c||selection.offering?actionButton('cancel-btn','↶','BACK'):'')+'</div>';
 return '<div class="flow-steps"><span class="'+(c?'done':'current')+'">1 ◇</span><span class="'+(c&&!move?'current':move?'done':'')+'">2 ◎</span><span class="'+(move?'current':'')+'">3 ✧</span></div><div class="flow-body"><div class="action-title">'+(phase?phase+' · ':'')+rune(title)+'</div>'+(c?optionsHtml(c):'')+(isFieldCard(c)?'<div class="field-choices"><button type="button" data-field="0" aria-pressed="'+(selection.owner===0)+'">P · 自分の場</button><button type="button" data-field="1" aria-pressed="'+(selection.owner===1)+'">C · 相手の場</button></div>':'')+(move&&result?.ok?ritualResult(game,move,result):'') +statusHtml+'</div>'+buttons;
}
let fitFrame=null;
function scheduleFit(){
 if(typeof requestAnimationFrame!=='function'){fitMath(document);return;}
 if(fitFrame!==null)return;
 fitFrame=requestAnimationFrame(()=>{fitFrame=null;fitMath(document);});
}
function render(){
 const scroll=['opponent','player','hand'].map(k=>{const e=k==='hand'?$(k):$(k).querySelector('.bases');return e?.scrollLeft||0;});
 const fieldPick=playerActive()&&isFieldCard(currentCard());$('opponent').className='field opponent'+(fieldPick?' field-selectable':'')+(fieldPick&&selection.owner===1?' field-selected':'');$('player').className='field'+(fieldPick?' field-selectable':'')+(fieldPick&&selection.owner===0?' field-selected':'');$('opponent').innerHTML=fieldMarkup(1);$('player').innerHTML=fieldMarkup(0);$('hand').innerHTML=handMarkup();
 const c=currentCard(),active=selection.owner===null||selection.target===null?null:game.boards[selection.owner]?.[selection.target];
 $('selected-card').innerHTML=swapSelection!==null?'↻':thinking&&comScene?.move?(comScene.move.pass?'»':comScene.move.discard?'↻':card(comScene.move.offering?comScene.move.offeringOp:comScene.state.hands[1][comScene.move.cardIndex])):c?card(c.id):'◇';
 $('selected-card').innerHTML='<span class="card-ink">'+$('selected-card').innerHTML+'</span>';
 $('selected-label').textContent=thinking?'C':active?name(selection.owner)+' · '+String(selection.target+1).padStart(2,'0'):rune('RITE');
 $('selected-formula').innerHTML=swapSelection!==null?(swapSelection.map(i=>card(game.hands[0][i])).join(' / ')||rune('SWAP')):thinking&&comScene?.stage>=2?operandsHtml(comScene.state,comScene.move):thinking?rune('THINK'):(isBinary()||c?.kind==='boardBinary')?binarySelectionHtml():active?formula(active):c?(isFieldCard(c)&&selection.owner!==null?name(selection.owner)+' ◎':rune('MARK')):rune('DRAW');
 $('action-panel').innerHTML=actionMarkup();$('hand-count').textContent=game.hands[0].length;$('deck-count').textContent='▤ '+game.deck.length;$('deck-mini').textContent='▤ '+game.deck.length;$('turn-indicator').textContent=game.finished?rune('END'):name(game.turn)+' · '+(game.pending?.phase==='bonus'?rune('BREAK')+' '+(game.pending.bonusCount||1):game.pending?rune('CHAIN'):rune('TURN'));$('turn-indicator').classList.toggle('busy',game.turn===1&&!game.finished);$('event-text').textContent=game.turn===0?'◈':'◇';$('log').innerHTML=game.log.slice(0,8).map(t=>'<div class="log-item">'+logRune(t)+'</div>').join('');$('log-mobile').innerHTML=game.log.map(t=>'<div class="log-item">'+logRune(t)+'</div>').join('');
 // Fit the newly inserted math before painting, including on selection.
 fitMath(document);
 scheduleFit();
 ['opponent','player','hand'].forEach((k,i)=>{const e=k==='hand'?$(k):$(k).querySelector('.bases');if(e)e.scrollLeft=scroll[i];});if(thinking&&comScene?.stage===2&&comScene.move?.target!=null){const e=$(comScene.move.owner===1?'opponent':'player').querySelector('.com-target');e?.scrollIntoView({block:'nearest',inline:'nearest'});}
}
// Animate the exact indices removed by rank reduction. Ghosts retain the old
// seal on screen while the new board is rendered, and never intercept input.
function animateBreak(move,result){
 if(result?.effect?.awakening||!motionAllowed()||!result?.effect?.erased||move.owner==null||typeof document.createElement!=='function'||!document.body)return;
 for(const owner of [0,1]){const field=$(owner?'opponent':'player'),indices=result.effect.removedByOwner?.[owner]||(owner===move.owner?result.effect.removed||[]:[]);
 for(const i of indices){
  const old=field.querySelector('[data-index="'+i+'"]');if(!old)continue;
  const art=old.querySelector('.seal-art');if(!art)continue;
  const r=art.getBoundingClientRect(),ghost=document.createElement('div');
  ghost.className='break-ghost'+(result.effect.shorts?.some(z=>z.owner===owner&&z.index===i)||result.effect.backlash?.owner===owner&&result.effect.backlash.index===i?' short-ghost':'');ghost.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
  // Fracture only the geometric seal, not the separate equation label.
  for(let j=0;j<4;j++){
   const fragment=document.createElement('div');fragment.className='seal-fragment fragment-'+j;
   fragment.innerHTML=art.querySelector(':scope > .sigil')?.outerHTML||sealMarkup(game.boards[owner][i]);ghost.appendChild(fragment);
  }
  for(let j=0;j<8;j++){const shard=document.createElement('i');shard.style.setProperty('--a',j*45+'deg');ghost.appendChild(shard);}
  document.body.appendChild(ghost);setTimeout(()=>ghost.remove(),850);
 }
 }
 }
function clearAwakeningCue(){if(awakeningCueTimer!==null)clearTimeout(awakeningCueTimer);awakeningCueTimer=null;const cue=$('awakening-cue');if(cue){cue.hidden=true;cue.innerHTML='';}}
function playAwakening(move,result,beforeState){
 const id=result?.effect?.awakening;if(!id)return;
 const cue=$('awakening-cue'),a=ACHIEVEMENTS[id],before=beforeState.boards[move.owner]?.[move.target];if(!cue||!a||!before)return;
 clearAwakeningCue();
 cue.innerHTML='<div class="aw-cue-card"><div class="aw-cue-heading">'+esc(name(move.owner))+' · '+esc(rune('AWAKENING'))+'</div><div class="aw-cue-stage"><div class="aw-cue-before">'+sealMarkup(before,'awakening-before')+'</div><div class="aw-cue-wave"></div><div class="aw-cue-after">'+awakenedArt(id)+'</div></div><div class="aw-cue-name">'+esc(rune(a.name))+'</div><div class="aw-cue-equation">'+mathMarkup(a.latex,a.name)+'</div></div>';
 cue.hidden=false;awakeningCueTimer=setTimeout(clearAwakeningCue,motionAllowed()?1700:1100);
}
function flashDestroyed(move,result){for(const owner of [0,1])if(result.state.boards[owner].length===0&&game.finished)$(owner?'opponent':'player').classList.add('field-destroyed');}
function takeTurn(move,result=resultFor(move)){if(!result?.ok){message={kind:'error',text:result?.reason||'操作できません',failures:result?.failures,complexity:result?.complexity};render();return;}const before=game;animateBreak(move,result);recordSealChanges(move,result);game=result.state;selection=fresh();swapSelection=null;message=null;lastScene=null;cached=null;save();render();flashDestroyed(move,result);playAwakening(move,result,before);runCom();}
function chooseCard(i){if(lockedCard(getCard(game.hands[0][i])))return;selection=fresh();selection.cardIndex=i;Object.assign(selection,currentCard()?.fixed||currentCard()?.modes?.[0]||{});selection.C=['PLUS_C','CONST_ADD'].includes(currentCard()?.id)?1:0;message=null;lastScene=null;render();}
function selectOperand(z){if(game.pending?.phase==='chain'&&z.kind==='basis'&&(z.owner!==game.pending.owner||z.index!==game.pending.target)){message={kind:'error',text:'同じ基底を選択してください。'};render();return;}if(selection.operands.length>=2)return;if(selection.operands.some(a=>a.kind===z.kind)){message={kind:'error',text:'場の基底と手札の関数カードを1枚ずつ選択してください。'};render();return;}selection.operands.push(z);if(z.kind==='basis'){selection.owner=z.owner;selection.target=z.index;}else selection.partnerIndex=z.index;selection.direction=selection.operands[0].kind==='hand'?'cardOverBasis':'basisOverCard';message=null;render();}
function selectBoardOperand(owner,index){
 if(index==null)return;
 if(!selection.operands.length){if(game.pending?.phase==='chain'&&(owner!==game.pending.owner||index!==game.pending.target)){message={kind:'error',text:'同じ基底を選択してください。'};render();return;}selection.owner=owner;selection.target=index;selection.operands=[{kind:'basis',owner,index}];}
 else if(owner!==selection.owner||index===selection.target){message={kind:'error',text:'同じ場の異なる2基底を選んでください。'};render();return;}
 else{selection.otherTarget=index;selection.partnerIndex=-1;selection.operands=[selection.operands[0],{kind:'basis',owner,index}];}
 message=null;render();
}
function selectTarget(owner,index){if(swapSelection!==null)return;if(!playerActive()){if(!thinking&&index!=null)showFormula(owner,index);return;}const c=currentCard();if(!c){if(index!=null)showFormula(owner,index);return;}if(c.kind==='boardBinary'){selectBoardOperand(owner,index);return;}if(game.pending?.phase==='chain'&&(owner!==game.pending.owner||index!==game.pending.target)){message={kind:'error',text:'同じ基底を選択してください。'};render();return;}if(c.kind==='binary'){if(index!=null)selectOperand({kind:'basis',owner,index});return;}if(!isFieldCard(c)&&index==null)return;selection.owner=owner;selection.target=isFieldCard(c)?null:index;message=null;const move=currentMove();render();}
function showRoutes(){
 const rows=awakeningRoutes(game,0),goals=Object.keys(ACHIEVEMENTS),rank=id=>{const r=rows.find(v=>v.goal===id);return r?.achieved?1000:r?.matched>=0?(r.remaining+2*r.missing.length):100;};
 const countLabel=r=>r.achieved?'達成済み':r.matched<0?'対応する基底なし':r.sourceCard?'手札から追加を含め '+r.remaining+' 手':r.remaining+' 演算';
 const routeHtml=r=>{
  const missing=r.missing.length?'<div class="route-missing">不足札（現在の手札）: '+r.missing.map(id=>esc(getCard(id).label)).join(' / ')+'</div>':'';
  const next=r.legal?'次の手を実行可能':r.matched<0?'出発式を構築':game.turn!==0?'自分の手番で確認':'次の手は未確定';
  return '<div class="route-path"><div class="route-summary">'+esc(countLabel(r))+' · '+esc(next)+'</div>'+missing+
   r.steps.map((step,j)=>'<div class="route-node '+(j===r.matched?'route-current':'')+'">'+formula(step.from)+(j===r.matched?'<small>'+ (r.sourceCard?'手札 '+esc(getCard(r.sourceCard).label):'現在の基底 '+(r.target+1))+'</small>':'')+'</div><div class="route-edge">↓ '+esc(routeLabel(step))+'</div>').join('')+
   '<div class="route-node route-root">'+mathMarkup(ACHIEVEMENTS[r.goal].latex,ACHIEVEMENTS[r.goal].name)+'</div></div>';
 };
 $('routes-body').innerHTML='<p class="route-intro">覚醒を目標に、登録済みの演算経路を確認できます。手札の不足数は補充・相手の攻撃を考慮しない目安です。緑は現在の式、金は達成先です。最短表示は登録経路内の候補で、全数学式の最短を保証しません。</p>'+goals.sort((a,b)=>rank(a)-rank(b)).map((id,i)=>{
   const candidates=rows.filter(r=>r.goal===id),best=candidates[0],g=ACHIEVEMENTS[id];
   return '<details class="route-goal" '+(i===0?'open':'')+'><summary><span>'+esc(rune(g.name))+'</span><small>'+esc(countLabel(best))+'</small><div class="route-goal-equation">'+mathMarkup(g.latex,g.name)+'</div><small>'+card(AWAKENING_EFFECTS[id].op)+' · '+esc(AWAKENING_EFFECTS[id].description)+'</small></summary>'+candidates.map((r,j)=>j===0?routeHtml(r):'<details class="route-alternative"><summary>代替ルート '+j+' · '+esc(countLabel(r))+'</summary>'+routeHtml(r)+'</details>').join('')+'</details>';
 }).join('');
 $('routes-dialog').showModal();
}
function selectHintMove(best,goal=null){
 if(!playerActive()||!best||!preview(game,best).ok)return;
 selection={...fresh(),...best,target:best.target??null};swapSelection=null;
 if(currentCard().kind==='boardBinary')selection.operands=[{kind:'basis',owner:best.owner,index:best.target},Number.isInteger(best.partnerIndex)&&best.partnerIndex>=0?{kind:'hand',index:best.partnerIndex}:{kind:'basis',owner:best.owner,index:best.otherTarget}];
 else if(currentCard().kind==='binary'){const a={kind:'basis',owner:best.owner,index:best.target},b={kind:'hand',index:best.partnerIndex};selection.operands=best.direction==='cardOverBasis'?[b,a]:[a,b];}
 if($('hint-dialog').open)$('hint-dialog').close();hintSnapshot=null;
 message=goal?{kind:'notice',text:'AWAKENING: '+ACHIEVEMENTS[goal].name+' — '+(preview(game,{...best,continue:true}).ok?'CAST OR CHAIN':'CAST')}:{kind:'notice',text:'提案した対象を確認して実行します。'};render();
}
function hint(){
 if(!playerActive())return;
 const moves=legalMoves(game,{limit:1000,perCardOwner:10});
 const best=moves.filter(m=>!m.discard&&!m.pass).sort((a,b)=>{const da=a.scoreDelta||[0,0],db=b.scoreDelta||[0,0];return(db[0]-db[1]*1.3)-(da[0]-da[1]*1.3);})[0];
 if(best){selectHintMove(best);return;}
 selection=fresh();message={kind:'notice',text:game.pending?'追加できる演算がありません。ターンを終了してください。':'合法手が見つかりません。カード交換を試してください。'};render();
}
function routeHint(){
 if(!playerActive())return;
 const rows=awakeningRoutes(game,0),seen=new Set(),suggestions=[];
 for(const r of rows){if(r.achieved||r.matched<0||seen.has(r.goal))continue;seen.add(r.goal);suggestions.push(r);}
 suggestions.sort((a,b)=>Number(b.legal)-Number(a.legal)||(a.remaining+2*a.missing.length)-(b.remaining+2*b.missing.length));
 hintSnapshot={game,suggestions};
 const routeHtml=(r,i)=>{
  const a=ACHIEVEMENTS[r.goal],step=r.steps[r.matched],missing=r.missing.length?r.missing.map(id=>esc(getCard(id).label)).join(' / '):'なし';
  return '<article class="hint-goal"><div class="hint-goal-title">'+esc(rune(a.name))+'</div><div class="hint-goal-equation">'+mathMarkup(a.latex,a.name)+'</div><small>'+card(AWAKENING_EFFECTS[r.goal].op)+' · '+esc(AWAKENING_EFFECTS[r.goal].description)+'</small><div class="hint-route-line">'+formula(step.from)+' <span>→</span> '+(r.remaining===1?mathMarkup(a.latex,a.name):formula(step.to))+'</div><small>残り '+r.remaining+' 手 · 不足札: '+missing+'</small><small>次: '+esc(r.sourceCard?'基底追加 '+getCard(r.sourceCard).label:routeLabel(step))+'</small>'+(r.legal?'<button class="hint-pick" type="button" data-hint-route="'+i+'">この演算を選択</button>':'<small class="hint-unavailable">現在は実行不可</small>')+'</article>';
 };
 $('hint-body').innerHTML='<h3>覚醒へのヒント</h3><p class="hint-note">登録経路と現在の盤面・手札から候補を表示します。演算を選択しても自動では実行されません。</p>'+(suggestions.length?suggestions.map(routeHtml).join(''):'<p>現在の基底・手札から始められる登録経路がありません。</p>')+'<button id="hint-all-routes" class="hint-pick" type="button">全覚醒ルートを見る</button>';
 $('hint-dialog').showModal();
}
function runCom(){if(game.finished||game.turn!==1)return;const serial=gameSerial;thinking=true;comScene=null;render();let ended=false,watchdog,worker,bestSoFar=null;
 const valid=()=>serial===gameSerial&&game.turn===1&&!game.finished;
 const finishScene=()=>{if(!valid()||!comScene)return;const scene=comScene;animateBreak(scene.move,scene.result);recordSealChanges(scene.move,scene.result);comScene=null;thinking=false;game=scene.result.state;lastScene=scene.result.description;selection=fresh();message=null;cached=null;save();render();flashDestroyed(scene.move,scene.result);playAwakening(scene.move,scene.result,scene.state);if(game.turn===1&&!game.finished)runCom();};
 const show=(move)=>{if(ended)return;ended=true;clearTimeout(watchdog);if(worker){worker.terminate();if(comWorker===worker)comWorker=null;}if(!valid())return;let result;try{result=move?preview(game,move):null;if(!result?.ok){move=game.pending?{pass:true}:swapMove(game);result=preview(game,move);}}catch{}if(!result?.ok){thinking=false;game.log.unshift('COM RITE FAILED. START A NEW DUEL.');render();return;}if(move.normalize){recordSealChanges(move,result);game=result.state;thinking=false;cached=null;save();render();runCom();return;}const scene={state:game,move,result,stage:1,finish:finishScene};comScene=scene;render();setTimeout(()=>{if(!valid()||comScene!==scene)return;scene.stage=2;render();setTimeout(()=>{if(!valid()||comScene!==scene)return;scene.stage=3;render();setTimeout(()=>{if(comScene===scene)finishScene();},800);},650);},550);};
 try{worker=new Worker('./com-worker.js?v=0.64',{type:'module'});comWorker=worker;watchdog=setTimeout(()=>show(bestSoFar),5000);worker.onmessage=e=>{if(e.data?.partial){bestSoFar=e.data.move||bestSoFar;return;}show(e.data?.move||bestSoFar);};worker.onerror=()=>show(bestSoFar);worker.postMessage(game);}catch{setTimeout(()=>{if(!valid()||ended)return;let m=null;try{m=chooseComMove(game);}catch{}show(m);},80);}
}
document.addEventListener('animationend',e=>{if(e.animationName!=='seal-overlay-life'||!e.target.classList?.contains('seal-animation'))return;const art=e.target.parentElement;art?.classList.remove('tracing');e.target.remove();});
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el){const field=e.target.closest('#opponent,#player');if(field&&playerActive()&&isFieldCard(currentCard()))selectTarget(field.id==='opponent'?1:0,null);return;}if(el.dataset.normalizeBasis!==undefined){if(!playerActive()||currentCard()||swapSelection!==null)return;const move={normalize:true,owner:0,target:Number(el.dataset.normalizeBasis)},p=preview(game,move);if(p.ok){$('formula-dialog').close();takeTurn(move,p);}return;}if(el.dataset.param!==undefined){if(!playerActive())return;const key=el.dataset.param;selection[key]=['a','b','power','point','C','diffSign'].includes(key)&&!['i','-i','unit'].includes(el.dataset.value)?Number(el.dataset.value):el.dataset.value;message=null;render();return;}if(el.dataset.hintRoute!==undefined){const r=hintSnapshot?.game===game?hintSnapshot.suggestions[Number(el.dataset.hintRoute)]:null;if(r?.legal)selectHintMove(r.move,r.goal);return;}if(el.dataset.awakened!==undefined){const id=el.dataset.awakened,owner=+el.dataset.awakenedOwner;if(playerActive()&&owner===0&&swapSelection===null){if(game.pending?.phase==='chain'){message={kind:'error',text:'全体演算は連続演算中には使用できません。'};render();return;}selection=selection.offering===id?fresh():{...fresh(),offering:id,offeringOp:AWAKENING_EFFECTS[id].op};message=null;render();}else{$('formula-title').textContent=rune(ACHIEVEMENTS[id].name);$('formula-body').innerHTML='<div class="inspect-awakened">'+awakenedArt(id)+'</div><div class="inspect-equation">'+card(AWAKENING_EFFECTS[id].op)+' · '+esc(AWAKENING_EFFECTS[id].description)+'</div>';$('formula-dialog').showModal();}return;}if(el.dataset.card!==undefined&&playerActive()){const i=+el.dataset.card;if(swapSelection!==null){if(LIMIT_CARDS.includes(game.hands[0][i]))return;swapSelection=swapSelection.includes(i)?swapSelection.filter(j=>j!==i):[...swapSelection,i];render();return;}if(isBinary()&&i!==selection.cardIndex&&FUNCTION_CARDS.includes(game.hands[0][i]))selectOperand({kind:'hand',index:i});else if(i===selection.cardIndex){selection=fresh();message=null;render();}else chooseCard(i);return;}if(el.dataset.field!==undefined){selectTarget(+el.dataset.field,null);return;}if(el.dataset.owner!==undefined){selectTarget(+el.dataset.owner,+el.dataset.index);return;}switch(el.id){case 'chain-btn':if(playerActive()&&currentMove())takeTurn({...currentMove(),continue:true});break;case 'pass-btn':if(playerActive()&&game.pending)takeTurn({pass:true});break;case 'act-btn':if(playerActive()&&currentMove())takeTurn(currentMove());break;case 'cancel-btn':swapSelection=null;selection=fresh();message=null;render();break;case 'inspect-btn':showFormula(selection.owner,selection.target);break;case 'skip-com':comScene?.finish();break;case 'hint-btn':hint();break;case 'route-btn':routeHint();break;case 'close-hint':$('hint-dialog').close();hintSnapshot=null;break;case 'hint-all-routes':$('hint-dialog').close();hintSnapshot=null;showRoutes();break;case 'swap-btn':if(playerActive()&&!game.pending){swapSelection=swapMove(game,currentCard()?[selection.cardIndex]:[]).cardIndices;selection=fresh();message=game.hands[0].some(id=>LIMIT_CARDS.includes(id))?{kind:'notice',text:'交換時は手札の極限カードをすべて交換してください'}:null;render();}break;case 'swap-confirm':if(playerActive()&&swapSelection?.length)takeTurn(swapMove(game,swapSelection));break;case 'restart-btn':start();break;case 'resign-btn':if(!game.finished&&confirm(rune('YIELD')+' ?')){clearAwakeningCue();hintSnapshot=null;gameSerial++;if(comWorker){comWorker.terminate();comWorker=null;}thinking=false;comScene=null;swapSelection=null;game=resign(game);save();render();}break;case 'new-btn':if(game.finished||confirm(rune('RENEW')+' ?'))start();break;case 'routes-btn':showRoutes();break;case 'close-routes':$('routes-dialog').close();break;case 'help-btn':$('help-dialog').showModal();break;case 'settings-btn':$('settings-panel').classList.toggle('show');break;case 'history-btn':$('log-dialog').showModal();break;case 'close-log':$('log-dialog').close();break;case 'close-formula':$('formula-dialog').close();break;case 'close-help':$('help-dialog').close();break;}});
document.addEventListener('change',e=>{const key=e.target.dataset?.generic;if(key){selection[key]=['a','b','power','point','C','diffSign'].includes(key)&&!['i','-i','unit'].includes(e.target.value)?Number(e.target.value):e.target.value;message=null;render();return;}if(e.target.id==='offering-select'){selection.offeringOp=e.target.value;selection.owner=null;selection.target=null;message=null;render();}if(e.target.id==='repeat-select'){selection.n=Number(e.target.value);message=null;render();}if(e.target.id==='complex-op-select'){selection.complexOp=e.target.value;message=null;render();}if(e.target.id==='path-select'){selection.path=e.target.value;message=null;render();}if(e.target.id==='research-select'){selection.research=e.target.value;message=null;render();}if(e.target.id==='diff-sign-select'){selection.diffSign=Number(e.target.value);message=null;render();}if(e.target.id==='interval-select'){selection.interval=e.target.value;message=null;render();}if(e.target.id==='scale-select'){selection.a=e.target.value==='i'?'i':Number(e.target.value);message=null;render();}if(e.target.id==='constant-select'){selection.C=+e.target.value;selection.owner=null;selection.target=null;message=null;render();}if(e.target.id==='side-select'){selection.side=e.target.value;selection.owner=null;selection.target=null;message=null;render();}if(e.target.id==='difficulty'){game.difficulty=e.target.value;save();}});
const prior=load();if(prior){game=prior;save();$('difficulty').value=prior.difficulty||'normal';$('extended').checked=!!prior.extended;render();if(game.turn===1&&!game.finished)runCom();}else start();window.addEventListener('load',()=>{if(game)render();});
window.addEventListener('resize',scheduleFit);
if(typeof ResizeObserver!=='undefined'){
 const observer=new ResizeObserver(scheduleFit);
 observer.observe($('hand'));observer.observe($('selected-card'));observer.observe($('opponent'));observer.observe($('player'));
}
document.fonts?.ready?.then(scheduleFit);
document.fonts?.addEventListener?.('loadingdone',scheduleFit);
