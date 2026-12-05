/* Deck data: adding a new card definition does not require UI changes.
   Effects are registered in engine.js. Original counts follow a player inventory,
   not an official guarantee of precise distribution. */
export const CARDS = [
  {id:'POWER',label:'□ᵃ',kind:'power',count:7,description:'指数 a を選び f(x)^a を作る'},
  {id:'AFFINE',label:'ax+b',kind:'affine',count:6,description:'x を ax+b に置換'},
  {id:'INTEGRAL',label:'∫',kind:'integral',count:0,description:'不定・定・重み付き・経路積分（対応式のみ）'},
  {id:'LIMIT',label:'lim',kind:'limit',count:0,description:'極限点・方向を選ぶ'},
  {id:'SIGMA',label:'Σ',kind:'sigma',count:0,description:'通常・交代、または n⁻ˣ 重み付き級数（自分の場）'},
  {id:'EVAL',label:'f(a)',kind:'evaluate',count:8,description:'自分の場で値を代入（確定結果のみ）'},
  {id:'CONST_ADD',label:'+C',kind:'constant',count:4,description:'f(x)+C'},
  {id:'CONST_MUL',label:'a□',kind:'scalar',count:2,description:'定数倍 a f(x)'},

  {id:'ZERO',label:'0',kind:'function',count:0,description:'基底0の追加／乗除算の材料'},
  {id:'ONE',label:'1',kind:'function',count:3,description:'基底1の追加／乗除算の材料'},
  {id:'X',label:'x',kind:'function',count:1,description:'基底xの追加／乗除算の材料'},
  {id:'X2',label:'x²',kind:'function',count:1,description:'基底x²の追加／乗除算の材料'},
  {id:'EXP',label:'eˣ',kind:'function',count:1,description:'基底eˣの追加／乗除算の材料'},
  {id:'SIN',label:'sin x',kind:'function',count:1,description:'基底sin xの追加／乗除算の材料'},
  {id:'COS',label:'cos x',kind:'function',count:1,description:'基底cos xの追加／乗除算の材料'},
  {id:'NEGEXP',label:'e⁻ˣ',kind:'function',count:1,description:'減衰指数関数：基底追加・乗除算の材料'},
  {id:'TAN',label:'tan x',kind:'function',count:1,description:'正接：基底追加・乗除算の材料'},
  {id:'LN_X',label:'ln x',kind:'function',count:1,description:'自然対数：基底追加・乗除算の材料'},
  {id:'RECIP_X',label:'1/x',kind:'function',count:2,description:'逆数：基底追加・乗除算の材料'},
  {id:'ROOT_X',label:'√x',kind:'function',count:1,description:'平方根：基底追加・乗除算の材料'},
  {id:'CAUCHY',label:'1/(1+x²)',kind:'function',count:2,description:'コーシー型関数：基底追加・乗除算の材料'},
  {id:'GAUSS',label:'e⁻ˣ²',kind:'function',count:2,description:'ガウス関数：基底追加・乗除算の材料'},
  {id:'C_LINEAR',label:'x+i',kind:'function',count:4,complex:true,description:'複素基底の追加・合成材料'},
  {id:'C_QUAD',label:'x²+ix',kind:'function',count:2,complex:true,description:'複素基底の追加・合成材料'},
  {id:'C_EULER',label:'eⁱˣ',kind:'function',count:2,complex:true,description:'複素基底の追加・合成材料'},
  {id:'C_NEG_EULER',label:'e⁻ⁱˣ',kind:'function',count:2,complex:true,description:'複素基底の追加・合成材料'},
  {id:'C_RECIP',label:'1/(x+i)',kind:'function',count:2,complex:true,description:'複素基底の追加・合成材料'},
  {id:'C_DAMPED',label:'e⁽⁻¹⁺ⁱ⁾ˣ',kind:'function',count:0,complex:true,description:'複素基底の追加・合成材料'},
  {id:'C_SIN',label:'sin x+ix',kind:'function',count:2,complex:true,description:'複素基底の追加・合成材料'},
  {id:'C_EXP',label:'eˣ+i',kind:'function',count:2,complex:true,description:'複素基底の追加・合成材料'},
  {id:'C_CUBIC',label:'x³+ix²',kind:'function',count:0,complex:true,expansion:true,strategy:true,description:'複素基底の追加・合成材料'},
  {id:'C_COS',label:'cos x+ix',kind:'function',count:2,complex:true,expansion:true,strategy:true,description:'複素基底の追加・合成材料'},
  {id:'NABLA',label:'∇',kind:'global',count:8,description:'対象の場全体を1階微分'},
  {id:'DELTA',label:'Δ',kind:'global',count:2,description:'対象の場全体を2階微分'},
  {id:'DIFF',label:'d/dx',kind:'single',count:8,description:'指定した基底を微分'},
  {id:'DIFF_PM',label:'D±1',kind:'diffSign',count:0,description:'D=d/dx。f′(x)±f(x)（符号を選択）'},
  {id:'DIFF2_PLUS',label:'D²+1',kind:'single',count:0,description:'D=d/dx。f″(x)+f(x)'},
  {id:'INTEGRATE',label:'∫dx',kind:'constant',count:0,description:'積分。積分定数Cを選べる'},
  {id:'MUL',label:'×',kind:'boardBinary',count:5,description:'相手の場の2基底を選び、最初の基底を fg に置換'},
  {id:'DIV',label:'÷',kind:'boardBinary',count:5,description:'相手の場の2基底を選び、最初の基底を f/g に置換'},
  {id:'COMPOSE',label:'∘',kind:'binary',count:4,description:'場の基底と関数カードを合成。外側→内側の順に選択'},
  {id:'LIM_PLUS',label:'lim +∞',kind:'single',count:0,description:'x→+∞ の極限'},
  {id:'LIM_MINUS',label:'lim −∞',kind:'single',count:0,description:'x→−∞ の極限'},
  {id:'LIM_ZERO',label:'lim 0',kind:'limitZero',count:0,description:'x→0の極限。片側も選択可能'},
  {id:'LIMSUP',label:'lim sup',kind:'single',count:0,description:'x→+∞ の上極限'},
  {id:'LIMINF',label:'lim inf',kind:'single',count:0,description:'x→+∞ の下極限'},
  {id:'SQRT',label:'√',kind:'single',count:0,description:'平方根を取る'},
  {id:'INVERSE',label:'f⁻¹',kind:'single',count:3,description:'実数の主枝で逆関数を取る'},
  {id:'LOG',label:'log',kind:'single',count:3,description:'自然対数を取る。オイラー形では連続な対数の枝を採用'},
  {id:'EXP_OP',label:'exp',kind:'single',count:2,description:'指数化（結果確定時のみ）'},
  {id:'SQUARE',label:'□²',kind:'single',count:0,description:'二乗（結果確定時のみ）'},
  {id:'INT_HALF',label:'∫ₐᵇ',kind:'interval',count:0,description:'片側積分：区間を選択（収束と結果が確定する場合のみ）'},
  {id:'INT_ALL',label:'∫₋ₐᵃ',kind:'interval',count:0,description:'対称積分：区間を選択（収束と結果が確定する場合のみ）'},
  {id:'LAPLACE',label:'ℒ',kind:'single',count:0,description:'ラプラス変換（結果確定時のみ）'},
  // Tactical expansion (v0.33): new functions and noncommutative arithmetic.
  {id:'X3',label:'x³',kind:'function',count:1,expansion:true,strategy:true,description:'三次関数を追加・演算材料に使用'},
  {id:'ABS_X',label:'|x|',kind:'function',count:1,expansion:true,strategy:true,description:'絶対値関数を追加・演算材料に使用'},
  {id:'ADD',label:'+',kind:'boardBinary',count:2,expansion:true,strategy:true,description:'相手の場の2基底を選び、最初の基底を f+g に置換'},
  {id:'SUB',label:'−',kind:'boardBinary',count:2,expansion:true,strategy:true,description:'相手の場の2基底を選び、最初の基底を f−g に置換'},
  {id:'SCALE',label:'x↦ax',kind:'scale',count:0,expansion:true,strategy:true,description:'f(x)をf(ax)へ変換（a=1/2, 2, i）'},
  {id:'RECIP',label:'1/f',kind:'single',count:0,expansion:true,strategy:true,description:'指定した基底の逆数（逆関数ではない）'},
  {id:'COMPLEX_OP',label:'ℂ',kind:'complexOp',count:2,expansion:true,description:'複素共役・絶対値・偏角・D±i'},
  {id:'PATH_INT',label:'∫C',kind:'pathIntegral',count:0,expansion:true,description:'認証可能な線積分・周回積分'},
  {id:'RESEARCH',label:'ℛ',kind:'research',count:0,expansion:true,description:'級数・メリン変換・ベータ積分・特殊値の厳密評価'},
  // Prototype expansion cards (opt-in deck option)
  {id:'PLUS_C',label:'+C',kind:'constant',count:0,expansion:true,description:'指定した基底に定数Cを加える（独自カード）'},
  {id:'REFLECT',label:'x↦−x',kind:'single',count:0,expansion:true,description:'f(x)をf(−x)へ変換する（独自カード）'}
];
// Fixed forms are physical cards; the three legacy generic cards are migration-only.
const splitSpecs=[
 ['LIMIT','PLUS','lim +∞','\\lim_{x\\to+\\infty}',{limitType:'LIM_PLUS'}],
 ['LIMIT','MINUS','lim −∞','\\lim_{x\\to-\\infty}',{limitType:'LIM_MINUS'}],
 ['LIMIT','ZERO','lim 0','\\lim_{x\\to0}',{limitType:'LIM_ZERO',side:'two'},2],
 ['LIMIT','ZERO_PLUS','lim 0⁺','\\lim_{x\\to0^+}',{limitType:'LIM_ZERO',side:'plus'}],
 ['LIMIT','ZERO_MINUS','lim 0⁻','\\lim_{x\\to0^-}',{limitType:'LIM_ZERO',side:'minus'}],
 ['LIMIT','SUP','lim sup','\\limsup_{x\\to\\infty}',{limitType:'LIMSUP'}],
 ['LIMIT','INF','lim inf','\\liminf_{x\\to\\infty}',{limitType:'LIMINF'}],
 ['INTEGRAL','UNIT','∫₀¹','\\int_0^1',{integral:'unit'},2],
 ['INTEGRAL','INDEF','∫ dx','\\int\\!dx',{integral:'indef'},2],
 ['INTEGRAL','ZERO_PLUS','∫₀∞','\\int_0^\\infty',{integral:'zeroPlus'},3],
 ['INTEGRAL','MINUS_ZERO','∫−∞₀','\\int_{-\\infty}^0',{integral:'minusZero'}],
 ['INTEGRAL','ONE_PLUS','∫₁∞','\\int_1^\\infty',{integral:'onePlus'}],
 ['INTEGRAL','X_PLUS','∫ₓ∞','\\int_x^\\infty',{integral:'xPlus'}],
 ['INTEGRAL','MINUS_X','∫−∞ˣ','\\int_{-\\infty}^x',{integral:'minusX'}],
 ['INTEGRAL','ALL','∫−∞∞','\\int_{-\\infty}^{\\infty}',{integral:'all'},2],
 ['INTEGRAL','SYMMETRIC','∫−xˣ','\\int_{-x}^{x}',{integral:'symmetricX'}],
 ['INTEGRAL','MELLIN','∫₀∞ tˣ⁻¹','\\int_0^\\infty t^{x-1}f(t)\\,dt',{integral:'weightedInfinite'},3],
 ['INTEGRAL','BETA','∫₀¹ tˣ⁻¹','\\int_0^1 t^{x-1}f(t)\\,dt',{integral:'weightedUnit'}],
 ['INTEGRAL','LAPLACE','ℒ','\\mathcal L',{integral:'laplace'},2],
 ['INTEGRAL','LINE_REAL','∫ 0→x','\\int_0^x f(z)\\,dz',{integral:'lineReal'}],
 ['INTEGRAL','LINE_IMAG','∫ 0→ix','\\int_0^{ix} f(z)\\,dz',{integral:'lineImag'}],
 ['INTEGRAL','LINE_DIAG','∫ 0→(1+i)x','\\int_0^{(1+i)x} f(z)\\,dz',{integral:'lineDiag'}],
 ['INTEGRAL','CIRCLE_HALF','∮ r=½','\\oint_{|z|=1/2}',{integral:'circleHalf'}],
 ['INTEGRAL','CIRCLE_ONE','∮ r=1','\\oint_{|z|=1}',{integral:'circleOne'}],
 ['INTEGRAL','CIRCLE_TWO','∮ r=2','\\oint_{|z|=2}',{integral:'circleTwo'},2],
 ['SIGMA','SUM','Σ','\\sum f(n)',{sigma:'sum'},3],
 ['SIGMA','ALT','Σ±','\\sum(-1)^{n-1}f(n)',{sigma:'alternating'},3],
 ['SIGMA','WEIGHT','Σ /nˣ','\\sum\\frac{f(n)}{n^x}',{sigma:'weighted'},2],
 ['SIGMA','WEIGHT_ALT','Σ± /nˣ','\\sum\\frac{(-1)^{n-1}f(n)}{n^x}',{sigma:'weightedAlternating'},2],
 ['SIGMA','POWER','Σ f(n)ˣ','\\sum f(n)^x',{sigma:'powerSum'},2],
 ['SIGMA','POWER_ALT','Σ± f(n)ˣ','\\sum(-1)^{n-1}f(n)^x',{sigma:'powerAlternating'},2]
];
const groupId=(base,o)=>{
 if(base==='LIMIT')return o.limitType;
 if(base==='INTEGRAL'){
  if(o.integral==='indef')return 'INTEGRATE';
  if(['unit','zeroPlus','minusZero','onePlus','xPlus','minusX'].includes(o.integral))return 'INT_HALF';
  if(['all','symmetricX'].includes(o.integral))return 'INT_ALL';
  if(['lineReal','lineImag','lineDiag','circleHalf','circleOne','circleTwo'].includes(o.integral))return 'PATH_INT';
 }
 return null;
};
for(const [base,suffix,label,latex,fixed,count=1] of splitSpecs){
 const id=base+'_'+suffix,g=groupId(base,fixed);
 CARDS.push({id,base,kind:base.toLowerCase(),label,latex,fixed,count:g?0:count,group:g,description:label+'：演算形式固定'});
 if(g){
  const card=CARDS.find(c=>c.id===g);
  card.base=base;card.kind=base.toLowerCase();card.count+=count;
  // Preserve the v0.61 card inventory in both deck modes.
  delete card.expansion;
  card.modes??=[];card.modes.push(fixed);
 }
}
for(const c of CARDS.filter(c=>c.modes)){
 if(c.modes.length===1)c.fixed=c.modes[0];
 if(c.id==='INT_HALF')c.label='∫ₐᵇ';
 if(c.id==='INT_ALL')c.label='∫₋ₐᵃ';
 if(c.id==='PATH_INT')c.label='∫C';
}
export const groupedCardId=id=>CARDS.find(c=>c.id===id)?.group||id;
export function cardModeOptions(card){return card.modes||[card.fixed].filter(Boolean);}

export function fixedCardId(base,opts={}){
 return groupId(base,opts)||CARDS.find(c=>c.base===base&&c.fixed&&Object.entries(c.fixed).every(([k,v])=>(opts[k]??(k==='side'?'two':undefined))===v))?.id||base;
}
export const CARD_MAP = Object.fromEntries(CARDS.map(card=>[card.id,card]));
export const CONSTANTS = [-2,-1,0,1,2];
export const FUNCTION_CARDS = CARDS.filter(c=>c.kind==='function').map(c=>c.id);
export const COMPLEX_FUNCTION_CARDS=CARDS.filter(c=>c.complex).map(c=>c.id);
export const makeDeck = (extended=true) => CARDS.flatMap(c=>!extended&&c.expansion?[]:Array(c.count).fill(c.id));

export const HAND_SIZE=8;
export const MAX_DIMENSION=4;
export const SCALES=[0.5,2,'i','-i'];
export const cardPool=id=>CARD_MAP[id]?.kind==='function'?'function':'operator';

export const LIMIT_CARDS=['LIMIT','LIM_PLUS','LIM_MINUS','LIM_ZERO','LIMSUP','LIMINF',...CARDS.filter(c=>c.base==='LIMIT').map(c=>c.id)];

export const INTEGRAL_INTERVALS=Object.freeze({
 INT_HALF:Object.freeze([
  {id:'zeroPlus',label:'0 → +∞',latex:'\\int_0^\\infty'},
  {id:'minusZero',label:'−∞ → 0',latex:'\\int_{-\\infty}^0'},
  {id:'onePlus',label:'1 → +∞',latex:'\\int_1^\\infty'},
  {id:'xPlus',label:'x → +∞',latex:'\\int_x^\\infty'},
  {id:'minusX',label:'−∞ → x',latex:'\\int_{-\\infty}^x'}
 ]),
 INT_ALL:Object.freeze([
  {id:'all',label:'−∞ → +∞',latex:'\\int_{-\\infty}^\\infty'},
  {id:'symmetricX',label:'−x → x',latex:'\\int_{-x}^x'}
 ])
});
export const integralIntervals=id=>INTEGRAL_INTERVALS[id]||[];
export const integralInterval=(id,value)=>integralIntervals(id).find(i=>i.id===(value??integralIntervals(id)[0]?.id));

export const POWERS=[-3,-2,-1,-.5,.5,2,3];
export const AFFINE_SCALES=[-2,-1,-.5,.5,1,2,'i','-i'];
export const AFFINE_SHIFTS=[-2,-1,0,1,2];
export const SCALARS=[-2,-1,.5,2];
export const EVALUATION_POINTS=[-2,-1,0,.5,1,2,3,4,Math.PI,5,6,7,8];
export const SIGMA_MODES=[['sum','Σ f(n)'],['alternating','Σ (−1)ⁿ⁻¹ f(n)'],['weighted','Σ f(n)/nˣ'],['weightedAlternating','Σ (−1)ⁿ⁻¹ f(n)/nˣ'],['powerSum','Σ f(n)ˣ'],['powerAlternating','Σ (−1)ⁿ⁻¹ f(n)ˣ']];
export const LIMIT_TYPES=[['LIM_PLUS','+∞'],['LIM_MINUS','−∞'],['LIM_ZERO','0'],['LIMSUP','sup'],['LIMINF','inf']];
export const INTEGRAL_MODES=[['indef','∫ dx'],['unit','0 → 1'],...Object.values(INTEGRAL_INTERVALS).flat().map(v=>[v.id,v.label]),['weightedInfinite','∫₀∞ tˣ⁻¹ f(t) dt'],['weightedUnit','∫₀¹ tˣ⁻¹ f(t) dt'],['laplace','∫₀∞ e⁻ˣᵗ f(t) dt'],['lineReal','0 → x'],['lineImag','0 → ix'],['lineDiag','0 → (1+i)x'],['circleHalf','CIRCLE r=1/2'],['circleOne','CIRCLE r=1'],['circleTwo','CIRCLE r=2']];
