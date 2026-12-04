import {ACHIEVEMENTS,researchPoints} from './special-values.js?v=0.54';
import {x,constant as n,fn,pow,mul,div,add,compose,simplify,complex} from './game-math.js?v=0.54';
export {ACHIEVEMENTS};
// Compatibility export: the only cap is now the shared four-slot field.
export const AWAKENING_CAP=4;
export const OFFERINGS=['AW_FIELD_LIMIT','AW_FIELD_INF','AW_FIELD_INTEGRATE','LIM_PLUS','LIM_MINUS','LIM_ZERO','LIMSUP','LIMINF','AW_INTEGRATE','AW_RE','AW_IM'];
export const virtualCards={AW_FIELD_LIMIT:{id:'AW_FIELD_LIMIT',label:'FIELD lim',kind:'global'},AW_FIELD_INF:{id:'AW_FIELD_INF',label:'FIELD ∫∞',kind:'global'},AW_FIELD_INTEGRATE:{id:'AW_FIELD_INTEGRATE',label:'FIELD ∫ⁿ',kind:'global'},AW_INTEGRATE:{id:'AW_INTEGRATE',label:'∫ⁿ',kind:'repeatIntegral'},AW_RE:{id:'AW_RE',label:'Re',kind:'single'},AW_IM:{id:'AW_IM',label:'Im',kind:'single'}};
const X=x(),eq=(a,b)=>JSON.stringify(simplify(a))===JSON.stringify(simplify(b));
const exact=(e,v)=>e?.t==='n'&&Math.abs(e.v-v)<1e-9*Math.max(1,Math.abs(v));
export function achievementFor(card,before,move,after){
 // Map generic integral/limit operations to the same certified predicates.
 if(card==='INTEGRAL'){
  if(move.integral==='all')card='INT_ALL';
  else if(move.integral==='zeroPlus')card='INT_HALF';
  else if(move.integral==='circleTwo'){card='PATH_INT';move={...move,path:'circleTwo'};}
  move={...move,interval:move.integral};
 }
 if(card==='LIMIT')card=move.limitType;
 if(card==='LIM_ZERO'&&(move.side??'two')==='two'&&eq(before,div(fn('sin',X),X))&&exact(after,1))return 'sinclimit';
 if(card==='INT_HALF'&&(move.interval??'zeroPlus')==='zeroPlus'&&eq(before,fn('cos',pow(X,2)))&&exact(after,Math.sqrt(Math.PI/8)))return 'fresnel';
 if(card==='EVAL'&&move.point===Math.PI&&eq(before,complex(fn('cos',X),fn('sin',X)))&&exact(after,-1))return 'euler';
 if(card==='SIGMA'){
  if(move.sigma==='sum'&&eq(before,pow(X,-2))&&exact(after,Math.PI**2/6))return 'basel';
  if(move.sigma==='alternating'&&eq(before,pow(X,-1))&&exact(after,Math.LN2))return 'alternating';
  if(move.sigma==='alternating'&&eq(before,pow(add(mul(n(2),X),n(-1)),-1))&&exact(after,Math.PI/4))return 'leibniz';
 }
 if(card==='EVAL'&&move.point===1&&eq(before,fn('atan',X))&&exact(after,Math.PI/4))return 'leibniz';
 if(card==='INT_ALL'&&(move.interval??'all')==='all'&&eq(before,fn('exp',mul(n(-1),pow(X,2))))&&exact(after,Math.sqrt(Math.PI)))return 'gaussian';
 if(card==='INT_HALF'&&(move.interval??'zeroPlus')==='zeroPlus'&&eq(before,div(fn('sin',X),X))&&exact(after,Math.PI/2))return 'dirichlet';
 if(card==='PATH_INT'&&move.path==='circleTwo'&&eq(before,div(n(1),complex(X,n(1))))&&after?.t==='complex'&&exact(after.re,0)&&exact(after.im,2*Math.PI))return 'cauchy';
 if(card==='RESEARCH'){
  if(move.research==='dirichletSum'&&eq(before,pow(X,-2))&&exact(after,Math.PI**2/6))return 'basel';
  if(move.research==='alternatingSum'&&eq(before,pow(X,-1))&&exact(after,Math.LN2))return 'alternating';
  if(move.research==='oddSum'&&eq(before,pow(X,-1))&&exact(after,Math.PI/4))return 'leibniz';
 }
 if(before.t!=='f')return null;
 let at;
 if(card==='EVAL'){
  const a=compose(before.arg,n(move.point));if(a.t==='n')at=a.v;
 }else if(card==='RESEARCH'&&Object.hasOwn(researchPoints,move.research)){
  const a=compose(before.arg,n(researchPoints[move.research]));if(a.t==='n')at=a.v;
 }else if(card==='LIM_ZERO'){
  // Only admit a known continuous argument at zero, not a sampled result.
  // For the supported shifted series/exp kernels, substitution is defined.
  try{const a=compose(before.arg,n(0));if(a.t==='n')at=a.v;}catch{}
 }
 if(at===undefined)return null;
 if((before.f==='Zeta'&&at===2||before.f==='PolyLog2'&&at===1)&&exact(after,Math.PI**2/6))return 'basel';
 if(before.f==='Gamma'&&at===.5&&exact(after,Math.sqrt(Math.PI)))return 'gammahalf';
 if(before.f==='DirichletBeta'&&at===1&&exact(after,Math.PI/4))return 'leibniz';
 if(before.f==='BetaHalf'&&at===.5&&exact(after,Math.PI))return 'betahalf';
 if(before.f==='Eta'&&at===1&&exact(after,Math.LN2))return 'alternating';
 if(before.f==='Zeta'&&at===-2&&exact(after,0))return 'trivialzero';
 return null;
}
