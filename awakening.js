import {ACHIEVEMENTS,researchPoints} from './special-values.js?v=0.61';
import {x,constant as n,fn,pow,mul,div,add,compose,simplify,complex} from './game-math.js?v=0.61';
export {ACHIEVEMENTS};
// Compatibility export: the only cap is now the shared four-slot field.
export const AWAKENING_CAP=4;
export const AWAKENING_EFFECTS=Object.freeze({
 zeta4:{op:'AW_ZETA_IV',label:'D⁶ FIELD',latex:'\\widehat{D^6}',effect:'derivative',n:6,description:'全体6階微分'},
 eta2:{op:'AW_EVEN',label:'EVEN FIELD',latex:'\\widehat{\\frac{1+R}{2}}',effect:'parity',sign:1,description:'全体偶関数成分抽出（R f(x)=f(−x)）'},
 beta3:{op:'AW_ODD',label:'ODD FIELD',latex:'\\widehat{\\frac{1-R}{2}}',effect:'parity',sign:-1,description:'全体奇関数成分抽出（R f(x)=f(−x)）'},
 gamma3:{op:'AW_FACTORIAL',label:'D−1 FIELD',latex:'\\widehat{D-1}',effect:'diffShift',sign:-1,description:'全体 f′−f'},
 zetaNeg1:{op:'AW_CONTINUATION',label:'D+1 FIELD',latex:'\\widehat{D+1}',effect:'diffShift',sign:1,description:'全体 f′＋f'},
 cauchyReal:{op:'AW_REAL_INTEGRAL',label:'∫−∞∞ FIELD',latex:'\\widehat{\\int_{-\\infty}^{\\infty}}',effect:'integral',interval:'all',description:'全体両側広義積分'},
 fresnelSin:{op:'AW_FRESNEL_S',label:'D²−1 FIELD',latex:'\\widehat{D^2-1}',effect:'diff2Shift',description:'全体 f″−f'},
 laplaceSin:{op:'AW_LAPLACE_S',label:'∫₀∞ FIELD',latex:'\\widehat{\\int_0^{\\infty}}',effect:'integral',interval:'zeroPlus',description:'全体正半軸積分'},
 laplaceCos:{op:'AW_LAPLACE_C',label:'∫−∞₀ FIELD',latex:'\\widehat{\\int_{-\\infty}^0}',effect:'integral',interval:'minusZero',description:'全体負半軸積分'},
 expLimit:{op:'AW_EXP_LIMIT',label:'lim 0⁺ FIELD',latex:'\\widehat{\\lim}_{x\\to0^+}',effect:'limit',limitType:'LIM_ZERO',side:'plus',description:'全体右極限'},
 cosLimit:{op:'AW_COS_LIMIT',label:'lim 0⁻ FIELD',latex:'\\widehat{\\lim}_{x\\to0^-}',effect:'limit',limitType:'LIM_ZERO',side:'minus',description:'全体左極限'},
 logLimit:{op:'AW_LOG_LIMIT',label:'ABS FIELD',latex:'\\widehat{|f|}',effect:'modulus',description:'全体絶対値（複素絶対値）'},
 basel:{op:'AW_BASEL',label:'D∞ FIELD',latex:'\\widehat{D^{\\infty}}',effect:'infiniteDerivative',description:'全体無限回微分'},
 gaussian:{op:'AW_GAUSS',label:'lim +∞ FIELD',latex:'\\widehat{\\lim}_{x\\to+\\infty}',effect:'limit',limitType:'LIM_PLUS',description:'全体 +∞ 極限'},
 alternating:{op:'AW_ETA',label:'lim −∞ FIELD',latex:'\\widehat{\\lim}_{x\\to-\\infty}',effect:'limit',limitType:'LIM_MINUS',description:'全体 −∞ 極限'},
 leibniz:{op:'AW_LEIBNIZ',label:'limsup FIELD',latex:'\\widehat{\\limsup}',effect:'limit',limitType:'LIMSUP',description:'全体上極限'},
 fresnel:{op:'AW_FRESNEL',label:'liminf FIELD',latex:'\\widehat{\\liminf}',effect:'limit',limitType:'LIMINF',description:'全体下極限'},
 dirichlet:{op:'AW_DIRICHLET',label:'lim 0 FIELD',latex:'\\widehat{\\lim}_{x\\to0}',effect:'limit',limitType:'LIM_ZERO',description:'全体原点極限'},
 gammahalf:{op:'AW_GAMMA',label:'D³ FIELD',latex:'\\widehat{D^3}',effect:'derivative',n:3,description:'全体3階微分'},
 betahalf:{op:'AW_BETA',label:'D⁴ FIELD',latex:'\\widehat{D^4}',effect:'derivative',n:4,description:'全体4階微分'},
 trivialzero:{op:'AW_ZETA_ZERO',label:'Im FIELD',latex:'\\widehat{\\operatorname{Im}}',effect:'imag',description:'全体虚部抽出'},
 cauchy:{op:'AW_CAUCHY',label:'Re FIELD',latex:'\\widehat{\\operatorname{Re}}',effect:'real',description:'全体実部抽出'},
 euler:{op:'AW_EULER',label:'ln FIELD',latex:'\\widehat{\\ln}',effect:'log',description:'全体対数'},
 sinclimit:{op:'AW_SINC',label:'D²+1 FIELD',latex:'\\widehat{D^2+1}',effect:'oscillator',description:'全体 f″+f'}
});
export const OFFERINGS=Object.values(AWAKENING_EFFECTS).map(e=>e.op);
export const virtualCards=Object.fromEntries(Object.values(AWAKENING_EFFECTS).map(e=>[e.op,{...e,id:e.op,kind:'global'}]));
const X=x(),eq=(a,b)=>JSON.stringify(simplify(a))===JSON.stringify(simplify(b));
const exact=(e,v)=>e?.t==='n'&&Math.abs(e.v-v)<1e-9*Math.max(1,Math.abs(v));
const expKernel=div(add(fn('exp',X),n(-1)),X),cosKernel=div(add(fn('cos',X),n(-1)),pow(X,2)),logKernel=div(fn('log',add(n(1),X)),X);
export function achievementFor(card,before,move,after){
 if(card==='INTEGRAL'&&move.integral==='unit'&&eq(before,pow(add(n(1),pow(X,2)),-1))&&exact(after,Math.PI/4))return 'leibniz';
 if(card==='SIGMA'&&move.sigma==='alternating'&&eq(before,pow(add(mul(n(2),X),n(-1)),-3))&&exact(after,Math.PI**3/32))return 'beta3';
 if(card==='INTEGRAL'&&move.integral==='laplace'){
  const c=pow(add(n(1),pow(X,2)),-1);
  if(eq(before,fn('sin',X))&&eq(after,c))return 'laplaceSin';
  if(eq(before,fn('cos',X))&&eq(after,mul(X,c)))return 'laplaceCos';
 }
 if(card==='INTEGRAL'&&move.integral==='all'&&eq(before,pow(add(n(1),pow(X,2)),-1))&&exact(after,Math.PI))return 'cauchyReal';
 if(card==='INTEGRAL'&&move.integral==='zeroPlus'&&eq(before,fn('sin',pow(X,2)))&&exact(after,Math.sqrt(Math.PI/8)))return 'fresnelSin';
 if(card==='SIGMA'&&move.sigma==='sum'&&eq(before,pow(X,-4))&&exact(after,Math.PI**4/90))return 'zeta4';
 if(card==='SIGMA'&&move.sigma==='alternating'&&eq(before,pow(X,-2))&&exact(after,Math.PI**2/12))return 'eta2';
 if((card==='LIMIT'&&move.limitType==='LIM_ZERO'||card==='LIM_ZERO')&&(move.side??'two')==='two'){
  if(eq(before,expKernel)&&exact(after,1))return 'expLimit';
  if(eq(before,cosKernel)&&exact(after,-.5))return 'cosLimit';
  if(eq(before,logKernel)&&exact(after,1))return 'logLimit';
 }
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
 if(before.f==='Zeta'&&at===4&&exact(after,Math.PI**4/90))return 'zeta4';
 if(before.f==='Eta'&&at===2&&exact(after,Math.PI**2/12))return 'eta2';
 if(before.f==='DirichletBeta'&&at===3&&exact(after,Math.PI**3/32))return 'beta3';
 if(before.f==='Gamma'&&at===3&&exact(after,2))return 'gamma3';
 if(before.f==='Zeta'&&at===-1&&exact(after,-1/12))return 'zetaNeg1';
 return null;
}
