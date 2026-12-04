import {x,constant as n,fn,pow,add,mul,div,complex,fromCard,simplify,display} from './game-math.js?v=0.59';
import {CARD_MAP,FUNCTION_CARDS,INTEGRAL_MODES,SIGMA_MODES,MAX_DIMENSION,fixedCardId} from './cards.js?v=0.59';
import {ACHIEVEMENTS} from './special-values.js?v=0.54';
const X=x(),Q=pow(X,2),R=pow(X,-1),R2=pow(X,-2),negQ=mul(n(-1),Q),gauss=fromCard('GAUSS'),sin=fromCard('SIN'),sinc=div(sin,X),negExp=fromCard('NEGEXP'),oddX=add(mul(n(2),X),n(-1)),oddR=pow(oddX,-1),oneMinus=add(n(1),mul(n(-1),X)),betaKernel=pow(oneMinus,-.5),cLinear=fromCard('C_LINEAR'),cRecip=fromCard('C_RECIP'),cauchy=fromCard('CAUCHY'),atan=fn('atan',X);
const edge=(id,from,to,opts={},material=null)=>({id:fixedCardId(id,opts),from:simplify(from),to:simplify(to),opts,material});
const route=(goal,...steps)=>({goal,steps});
const power=(from,to,power)=>edge('POWER',from,to,{power});
const affine=(from,to,a,b)=>edge('AFFINE',from,to,{a,b});
const sigma=(from,to,sigma)=>edge('SIGMA',from,to,{sigma});
const integ=(from,to,integral,C=0)=>edge('INTEGRAL',from,to,{integral,C});
const ev=(from,to,point)=>edge('EVAL',from,to,{point});
const Beta=fn('DirichletBeta',X),Z=fn('Zeta',X),Z2=fn('Zeta',add(X,n(2))),Zm2=fn('Zeta',add(X,n(-2))),G=fn('Gamma',X),B=fn('BetaHalf',X),Eta=fn('Eta',X),E1=fn('Eta',add(X,n(1)));
const pi4=n(Math.PI/4),pi2=n(Math.PI/2),basel=n(Math.PI**2/6),sqrtpi=n(Math.sqrt(Math.PI));
const q=power(X,Q,2),recip=power(X,R,-1),qrecip=power(Q,R2,-1);
const odd=affine(R,oddR,2,-1);
const neg= edge('CONST_MUL',Q,negQ,{a:-1}),exp=edge('EXP_OP',negQ,gauss);
const betaShift=affine(X,oneMinus,-1,1),betaPower=power(oneMinus,betaKernel,-.5);
const sumBasel=sigma(R2,basel,'sum'),sumLeib=sigma(oddR,pi4,'alternating'),sumAlt=sigma(R,n(Math.LN2),'alternating');
const gaussInt=integ(gauss,sqrtpi,'all'),dirInt=integ(sinc,pi2,'zeroPlus');
export const AWAKENING_ROUTES=[
 route('basel',q,qrecip,sumBasel),
 route('basel',power(X,R2,-2),sumBasel),
 route('basel',q,qrecip,sigma(R2,Z2,'weighted'),ev(Z2,basel,0)),
 route('basel',sigma(n(1),Z,'weighted'),ev(Z,basel,2)),
 route('alternating',recip,sumAlt),
 route('alternating',recip,sigma(R,E1,'weightedAlternating'),ev(E1,n(Math.LN2),0)),
 route('alternating',sigma(n(1),Eta,'weightedAlternating'),ev(Eta,n(Math.LN2),1)),
 route('leibniz',recip,odd,sumLeib),
 route('leibniz',recip,odd,sigma(oddR,Beta,'powerAlternating'),ev(Beta,pi4,1)),
 route('basel',recip,sigma(R,Z,'powerSum'),ev(Z,basel,2)),
 route('alternating',recip,sigma(R,Eta,'powerAlternating'),ev(Eta,n(Math.LN2),1)),
 route('leibniz',affine(X,oddX,2,-1),power(oddX,oddR,-1),sumLeib),
 route('leibniz',integ(cauchy,atan,'indef'),ev(atan,pi4,1)),
 route('gaussian',q,neg,exp,gaussInt),
 route('gaussian',q,edge('COMPOSE',Q,gauss,{direction:'cardOverBasis'},'NEGEXP'),gaussInt),
 route('dirichlet',edge('DIV',sin,sinc,{},'X'),dirInt),
 route('dirichlet',recip,edge('MUL',R,sinc,{},'SIN'),dirInt),
 route('gammahalf',integ(negExp,G,'weightedInfinite'),ev(G,sqrtpi,.5)),
 route('gammahalf',affine(fromCard('EXP'),negExp,-1,0),integ(negExp,G,'weightedInfinite'),ev(G,sqrtpi,.5)),
 route('betahalf',betaShift,betaPower,integ(betaKernel,B,'weightedUnit'),ev(B,n(Math.PI),.5)),
 route('trivialzero',q,sigma(Q,Zm2,'weighted'),ev(Zm2,n(0),0)),
 route('trivialzero',sigma(n(1),Z,'weighted'),ev(Z,n(0),-2)),
 route('cauchy',power(cLinear,cRecip,-1),integ(cRecip,complex(n(0),n(2*Math.PI)),'circleTwo')),
 route('sinclimit',edge('DIV',sin,sinc,{},'X'),edge('LIMIT',sinc,n(1),{limitType:'LIM_ZERO',side:'two'})),
 route('sinclimit',recip,edge('MUL',R,sinc,{},'SIN'),edge('LIMIT',sinc,n(1),{limitType:'LIM_ZERO',side:'two'})),
 route('fresnel',q,edge('COMPOSE',Q,fn('cos',Q),{direction:'cardOverBasis'},'COS'),integ(fn('cos',Q),n(Math.sqrt(Math.PI/8)),'zeroPlus')),
 route('euler',affine(fromCard('EXP'),fromCard('C_EULER'),'i',0),ev(fromCard('C_EULER'),n(-1),Math.PI))
];
const routeKey=e=>JSON.stringify(simplify(e));
export const routeEqual=(a,b)=>routeKey(a)===routeKey(b);
// Public-board-only potential for the normal COM evaluator; not a free achievement.
const potential=new Map(),cardKeys=new Map();
for(const r of AWAKENING_ROUTES)r.steps.forEach((step,j)=>{
 const key=routeKey(step.from),goals=potential.get(key)||new Map(),distance=r.steps.length-j;
 goals.set(r.goal,Math.min(distance,goals.get(r.goal)??Infinity));potential.set(key,goals);
});
export function routePotential(board,achieved=[]){
 const scores=new Map(),done=new Set(achieved);
 for(const e of board)for(const [id,d] of potential.get(routeKey(e))||[]){
  if(!done.has(id))scores.set(id,Math.max(scores.get(id)||0,1/d));
 }
 return [...scores.values()].sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0);
}
const cardKey=id=>{if(!cardKeys.has(id))cardKeys.set(id,routeKey(fromCard(id)));return cardKeys.get(id);};
export function routeLabel(step){
 const {opts:o}=step,id=CARD_MAP[step.id]?.base||step.id;
 if(id==='POWER')return 'POWER '+o.power;
 if(id==='AFFINE')return 'x → '+o.a+'x'+(o.b>=0?'+':'')+o.b;
 if(id==='CONST_MUL')return '× '+o.a;
 if(id==='SIGMA')return SIGMA_MODES.find(v=>v[0]===o.sigma)?.[1]||'Σ';
 if(id==='INTEGRAL')return '∫ '+(INTEGRAL_MODES.find(v=>v[0]===o.integral)?.[1]||'')+(o.integral==='indef'?' · C='+o.C:'');
 if(id==='LIMIT')return 'lim '+({LIM_ZERO:'x → 0',LIM_PLUS:'x → +∞',LIM_MINUS:'x → −∞',LIMSUP:'sup',LIMINF:'inf'})[o.limitType];
 if(id==='CONST_ADD')return '+ '+o.C;
 if(id==='EVAL')return 'x = '+(o.point===.5?'1/2':o.point===Math.PI?'π':o.point);
 return (CARD_MAP[id]?.label||id)+(step.material?' · '+CARD_MAP[step.material].label:'');
}
function requirements(steps,board,hand){
 const left=[...hand],missing=[];
 for(const step of steps){
  for(const id of [step.id,...(step.material&&(step.id==='COMPOSE'||!board.some(e=>routeEqual(e,fromCard(step.material))))?[step.material]:[])]){
   const i=left.indexOf(id);if(i>=0)left.splice(i,1);else missing.push(id);
  }
 }
 return missing;
}
export function routeCandidates(s,actor=s.turn){
 const board=s.boards[actor],hand=s.hands[actor],done=new Set(s.achievements?.[actor]||[]),rows=[],keys=board.map(routeKey),pending=actor===s.turn?s.pending:null;
 AWAKENING_ROUTES.forEach((r,pathIndex)=>{
  let matched=-1,target=-1,sourceCard=null;
  for(let j=0;j<r.steps.length;j++){
   const k=routeKey(r.steps[j].from),t=keys.findIndex((e,i)=>(pending?.phase!=='chain'||pending.owner===actor&&pending.target===i)&&e===k);if(t>=0){matched=j;target=t;}
  }
  if(matched<0&&!pending&&board.length+(s.awakened?.[actor]?.length||0)<MAX_DIMENSION){
   for(let j=0;j<r.steps.length;j++){
    const k=routeKey(r.steps[j].from),card=hand.find(id=>FUNCTION_CARDS.includes(id)&&cardKey(id)===k);
    if(card){matched=j;sourceCard=card;}
   }
  }
  const steps=r.steps.slice(Math.max(0,matched)),first=steps[0],remaining=steps.length+(sourceCard?1:0),missing=requirements(steps,board,sourceCard?hand.filter((_,i)=>i!==hand.indexOf(sourceCard)):hand);
  let move=null;
  if(matched>=0){
   if(sourceCard)move={cardIndex:hand.indexOf(sourceCard),owner:actor,target:null};
   else{
    const cardIndex=hand.indexOf(first.id);
    if(cardIndex>=0&&(!pending||pending.phase!=='chain'||pending.owner===actor&&pending.target===target)){
     move={cardIndex,owner:actor,target,...first.opts};
     if(first.material){
      const t=board.findIndex((e,i)=>i!==target&&routeEqual(e,fromCard(first.material)));
      if(first.id!=='COMPOSE'&&t>=0)move.otherTarget=t;
      else {const p=hand.indexOf(first.material);if(p<0||p===cardIndex)move=null;else move.partnerIndex=p;}
     }
    }
   }
  }
  rows.push({goal:r.goal,pathIndex,steps:r.steps,matched,target,sourceCard,remaining,missing,move,achieved:done.has(r.goal),legal:false});
 });
 return rows.sort((a,b)=>Number(b.matched>=0)-Number(a.matched>=0)||a.missing.length-b.missing.length||a.remaining-b.remaining);
}
