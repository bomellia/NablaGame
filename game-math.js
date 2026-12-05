import {researchPoints,exactSpecial,specialNames} from './special-values.js?v=0.61';
/* Game-level complex arithmetic and certified transform rules.
   Real symbolic core is intentionally retained; unsupported complex branches
   and transform/integral forms are refused rather than guessed. */
import * as R from './symbolic-extended.js?v=0.61';
import {asymptoticLimit,periodicRange,trigExtrema,trigSumPoleSigns,trigLocalLimit,hasRealTail} from './asymptotic.js?v=0.46';
export * from './symbolic-extended.js?v=0.61';
const n=R.constant,X=R.x,Z=()=>n(0),O=()=>n(1);
const fail=msg=>{throw new R.Unsupported(msg);};
const zero=e=>e?.t==='n'&&e.v===0;
const isC=e=>e?.t==='complex';
const pair=e=>isC(e)?[e.re,e.im]:[e,Z()];
const equal=(a,b)=>R.sig(R.simplify(a))===R.sig(R.simplify(b));
const plus=(...a)=>R.simplify(R.add(...a)), times=(...a)=>R.simplify(R.mul(...a)), power=(a,b)=>R.simplify(R.pow(a,b)), quotient=(a,b)=>R.simplify(R.div(a,b)), F=(name,a)=>R.simplify(R.fn(name,a));
export function complex(re,im){
 re=R.simplify(re);im=R.simplify(im);
 return zero(im)?re:{t:'complex',re,im};
}
export function simplify(e){return isC(e)?complex(e.re,e.im):R.simplify(e);}
const hyperbolicExp=(name,u)=>plus(times(n(.5),F('exp',u)),times(n(name==='sinh'?-.5:.5),F('exp',times(n(-1),u))));
// Distribute a real scalar through a sum so Euler pairs cancel symbolically.
export function linearScale(e,k){if(isC(e))return complex(linearScale(e.re,k),linearScale(e.im,k));if(e.t==='a')return plus(...e.v.map(v=>linearScale(v,k)));return times(n(k),e);}
// Normalize a representative coefficient without changing ratios of terms.
export function unitCoefficient(e){
 e=simplify(e);if(zero(e))return e;
 const component=isC(e)?(!zero(e.re)?e.re:e.im):e,parts=component.t==='a'?component.v:[component];
 const term=parts.find(v=>v.t!=='n')||parts[0];
 const k=term.t==='n'?term.v:term.t==='m'&&term.v[0]?.t==='n'?term.v[0].v:1;
 if(!Number.isFinite(k)||k===0)fail('代表係数を確定できません');
 return simplify(linearScale(e,1/k));
}
export function add(...items){
 if(!items.some(isC))return R.add(...items);
 const ps=items.map(pair);return complex(plus(...ps.map(p=>p[0])),plus(...ps.map(p=>p[1])));
}
export function mul(...items){
 if(!items.some(isC))return R.mul(...items);
 let a=O(),b=Z();
 for(const item of items){const [c,d]=pair(item);const re=plus(times(a,c),times(n(-1),b,d));b=plus(times(a,d),times(b,c));a=re;}
 return complex(a,b);
}
export function div(a,b){
 if(!isC(a)&&!isC(b))return R.div(a,b);
 const [u,v]=pair(a),[c,d]=pair(b);
 const den=plus(power(c,2),power(d,2));
 if(zero(den))fail('0で除算できません');
 return complex(quotient(plus(times(u,c),times(v,d)),den),quotient(plus(times(v,c),times(n(-1),u,d)),den));
}
export function pow(e,k){
 if(!isC(e)){
  if(e.t==='n'&&e.v<0&&Number.isFinite(k)&&!Number.isInteger(k)){
   const v=(-e.v)**k,theta=k*Math.PI;
   if(!Number.isFinite(v))fail('数値計算の表現範囲を超えています');
   return complex(n(v*Math.cos(theta)),n(v*Math.sin(theta)));
  }
  return R.pow(e,k);
 }
 if(!Number.isFinite(k))fail('指数を有限数として表現できません');
 if(!Number.isSafeInteger(k)){
  const [a,b]=pair(e);
  if(a.t==='n'&&b.t==='n'){
   const r=Math.hypot(a.v,b.v),theta=Math.atan2(b.v,a.v),v=r**k;
   if(!Number.isFinite(v))fail('数値計算の表現範囲を超えています');
   return complex(n(v*Math.cos(k*theta)),n(v*Math.sin(k*theta)));
  }
  // Principal power of i*b(x), on the real domain of b.
  if(zero(a)){
   const magnitude=power(F('abs',b),k),theta=k*Math.PI/2;
   return complex(times(n(Math.cos(theta)),magnitude),times(n(Math.sin(theta)),F('sign',b),magnitude));
  }
  if(k===.5)return fn('sqrt',e);
  // General real exponents can use exp(k Log(z)) when the branch is certified.
  return fn('exp',linearScale(fn('log',e),k));
 }
 if(k<0)return div(O(),pow(e,-k));
 let a=O(),b=e;while(k>0){if(k%2===1)a=mul(a,b);k=Math.floor(k/2);if(k)b=mul(b,b);}return a;
}
// Prove the imaginary part cannot vanish on any open real interval.
 // This permits the half-angle principal argument away from isolated zeros.
function isolatedZeros(e){
 if(e.t==='n')return e.v!==0;
 if(e.t==='x')return true;
 if(e.t==='p')return isolatedZeros(e.b);
 if(e.t==='m')return e.v.every(isolatedZeros);
 if(e.t==='f'&&e.f==='exp')return true;
 if(e.t==='f'&&['sin','cos','tan'].includes(e.f)&&e.arg.t==='x')return true;
 return false;
}
function modulus(a,b){return F('sqrt',plus(power(a,2),power(b,2)));}
function sign(e){
 if(e.t==='n')return Math.sign(e.v);
 if(e.t==='f'&&['exp','abs','sqrt'].includes(e.f))return 1;
 if(e.t==='p'&&Number.isInteger(e.e)&&e.e%2===0)return 1;
 if(e.t==='m'){let s=1;for(const p of e.v){const q=sign(p);if(q===null)return null;s*=q;}return s;}
 if(e.t==='a'){const ss=e.v.map(sign);if(ss.every(v=>v===0||v===1))return 1;if(ss.every(v=>v===0||v===-1))return -1;}
 return null;
}
export function fn(name,e){
 if(name==='exp'&&e?.t==='f'&&e.f==='log')return simplify(e.arg);
 e=simplify(e);
 if(isC(e)){
  const [a,b]=pair(e);
  if(name==='exp')return complex(times(F('exp',a),F('cos',b)),times(F('exp',a),F('sin',b)));
  if(['sin','cos','tan'].includes(name)){
   const sh=hyperbolicExp('sinh',b),ch=hyperbolicExp('cosh',b);
   const s=complex(times(F('sin',a),ch),zero(a)?sh:times(F('cos',a),sh));
   const c=complex(zero(a)?ch:times(F('cos',a),ch),times(n(-1),F('sin',a),sh));
   return name==='sin'?s:name==='cos'?c:div(s,c);
  }
  if(['sqrt','log'].includes(name)&&a.t==='n'&&b.t==='n'){
   const r=Math.hypot(a.v,b.v),theta=Math.atan2(b.v,a.v);
   if(name==='log'){if(r===0)fail('ln(0)は未定義です');return complex(n(Math.log(r)),n(theta));}
   return complex(n(Math.sqrt(r)*Math.cos(theta/2)),n(Math.sqrt(r)*Math.sin(theta/2)));
  }
  if(name==='abs')return modulus(a,b);
  if(name==='logabs')return F('log',modulus(a,b));
  if(name==='sqrt'&&zero(a))return pow(e,.5);
  if(name==='log'&&zero(a))return complex(F('logabs',b),times(n(Math.PI/2),F('sign',b)));
  if(['sqrt','log'].includes(name)&&isolatedZeros(b)){
   const r=modulus(a,b);
   // Principal branch on the complement of the negative-real branch cut.
   // At isolated crossings, the existing game convention ignores point gaps.
   if(name==='sqrt')return complex(F('sqrt',times(n(.5),plus(r,a))),times(F('sign',b),F('sqrt',times(n(.5),plus(r,times(n(-1),a))))));
   return complex(F('log',r),times(n(2),F('atan',quotient(b,plus(r,a)))));
  }
  fail('この複素数値関数の主枝計算は未対応です');
 }
 if(name==='sqrt'&&sign(e)===-1)return complex(Z(),F('sqrt',times(n(-1),e)));
 if(name==='log'&&sign(e)===-1)return complex(F('log',times(n(-1),e)),n(Math.PI));
 return R.fn(name,e);
}
// LOG-card convention: use a certified continuous logarithm for Euler forms.
// This is a logarithm branch along the parametrized curve, not the principal
// logarithm on the entire complex plane. Keep fn('log',...) unchanged for
// principal powers, argument extraction and every other complex operation.
function trigFactor(e,name){
 const factors=e.t==='m'?e.v:[e],hits=factors.filter(t=>t.t==='f'&&t.f===name);
 if(hits.length!==1)return null;
 const rest=factors.filter(t=>t!==hits[0]);
 return {phase:hits[0].arg,amplitude:rest.length?times(...rest):O()};
}
function strictlyPositiveAmplitude(e){
 if(e.t==='n')return e.v>0;
 if(e.t==='f'&&e.f==='exp')return true;
 if(e.t==='m')return e.v.every(strictlyPositiveAmplitude);
 return false;
}
export function gameLog(e){
 e=simplify(e);
 if(isC(e)){
  const a=trigFactor(e.re,'cos'),b=trigFactor(e.im,'sin');
  if(a&&b&&equal(a.phase,b.phase)&&strictlyPositiveAmplitude(a.amplitude)){
   const orientation=equal(a.amplitude,b.amplitude)?1:equal(times(n(-1),a.amplitude),b.amplitude)?-1:0;
   if(orientation)return complex(F('log',a.amplitude),times(n(orientation),a.phase));
  }
 }
 return fn('log',e);
}
export function fromCard(id){
 const x=X();
 switch(id){
  case 'C_LINEAR':return complex(x,O());
  case 'C_QUAD':return complex(power(x,2),x);
  case 'C_EULER':return complex(F('cos',x),F('sin',x));
  case 'C_NEG_EULER':return complex(F('cos',x),times(n(-1),F('sin',x)));
  case 'C_RECIP':return div(O(),complex(x,O()));
  case 'C_DAMPED':return mul(F('exp',times(n(-1),x)),complex(F('cos',x),F('sin',x)));
  case 'C_SIN':return complex(F('sin',x),x);
  case 'C_EXP':return complex(F('exp',x),O());
  case 'C_CUBIC':return complex(power(x,3),power(x,2));
  case 'C_COS':return complex(F('cos',x),x);
  case 'X3':return power(x,3);
  case 'ABS_X':return F('abs',x);
  case 'SINH_X':return F('sinh',x);
  case 'COSH_X':return F('cosh',x);
  case 'NEGEXP':return F('exp',times(n(-1),x));
  case 'TAN':return F('tan',x);
  case 'LN_X':return F('log',x);
  case 'RECIP_X':return power(x,-1);
  case 'ROOT_X':return F('sqrt',x);
  case 'CAUCHY':return power(plus(O(),power(x,2)),-1);
  case 'GAUSS':return F('exp',times(n(-1),power(x,2)));
  default:return R.fromCard(id);
 }
}
// Structural substitution, using the same constructors as other cards.
export function compose(outer,inner){
 const g=simplify(inner);
 function substitute(e){
  switch(e.t){
   case 'n':return e;
   case 'x':return g;
   case 'a':return add(...e.v.map(substitute));
   case 'm':return mul(...e.v.map(substitute));
   case 'p':return pow(substitute(e.b),e.e);
   case 'complex':return add(substitute(e.re),mul(complex(Z(),O()),substitute(e.im)));
   case 'f':{
    if(isC(g)&&e.f==='sign')fail('非正則な実数関数への複素代入は未対応です');
    const u=simplify(substitute(e.arg));
    return fn(e.f,u);
   }
   default:fail('この関数の合成は未対応です');
  }
 }
 return simplify(substitute(simplify(outer)));
}
export function derivative(e){return isC(e)?complex(R.derivative(e.re),R.derivative(e.im)):R.derivative(e);}
export function integrate(e,C=0){
 if(isC(e))return complex(integrate(e.re,C),integrate(e.im,0));
 e=simplify(e);
 // d|u|/dx = sgn(u)u' away from isolated zeros (game convention).
 const fs=e.t==='m'?e.v:[e];
 for(const f of fs){if(f.t!=='f'||f.f!=='sign')continue;
  const rest=times(...fs.filter(v=>v!==f));const du=R.simplify(R.derivative(f.arg));
  if(zero(du))continue;
  try{const k=quotient(rest,du);if(k.t==='n')return plus(times(k,F('abs',f.arg)),n(C));}catch{}
 }
 try{return R.integrate(e,C);}catch(error){if(!(error instanceof R.Unsupported||error instanceof RangeError))throw error;}
 // Additional u-substitution: recognize f(u)u' by symbolic cancellation.
 if(e.t==='a')return plus(...e.v.map(v=>integrate(v,0)),n(C));
 for(const term of fs){
  const u=term.t==='f'?term.arg:term.t==='p'?term.b:null;if(!u||u.t==='x'||u.t==='n')continue;
  const du=simplify(derivative(u));if(zero(du))continue;
  try{
   const rest=times(...fs.filter(v=>v!==term)),ratio=simplify(quotient(rest,du));if(ratio.t!=='n')continue;
   if(!equal(rest,times(ratio,du)))continue;
   const kernel=term.t==='f'?F(term.f,X()):power(X(),term.e),p=R.integrate(kernel,0),candidate=simplify(add(linearScale(compose(p,u),ratio.v),n(C)));
   if(equal(derivative(candidate),e))return candidate;
  }catch(error){if(!(error instanceof R.Unsupported||error instanceof RangeError))throw error;}
 }
 fail('この積分は対応済みの初等関数・特殊関数で表せません');
}
// Pointwise limit of the n-th derivative; certify only known families.
function polynomialTree(e){return e.t==='n'||e.t==='x'||e.t==='a'&&e.v.every(polynomialTree)||e.t==='m'&&e.v.every(polynomialTree)||e.t==='p'&&Number.isInteger(e.e)&&e.e>=0&&polynomialTree(e.b);}
export function infiniteDerivative(e){
 e=simplify(e);
 if(isC(e))return complex(infiniteDerivative(e.re),infiniteDerivative(e.im));
 if(e.t==='a')return plus(...e.v.map(infiniteDerivative));
 if(polynomialTree(e))return Z();
 const [c,b]=scalar(e);
 if(c!==1)return times(n(c),infiniteDerivative(b));
 if(b.t==='f'&&['exp','sin','cos'].includes(b.f)){
  const d=R.simplify(R.derivative(b.arg));
  if(d.t==='n'&&Math.abs(d.v)<1)return Z();
  if(b.f==='exp'&&d.t==='n'&&d.v===1)return b;
 }
 fail('無限回微分の極限を確定できません');
}
export function inverse(e){if(isC(e))fail('複素数値関数の逆関数は未対応です');return R.inverse(e);}
export function substituteNegX(e){return isC(e)?complex(R.substituteNegX(e.re),R.substituteNegX(e.im)):R.substituteNegX(e);}
export function expressionSize(e){return isC(e)?1+R.expressionSize(e.re)+R.expressionSize(e.im):R.expressionSize(e);}
export function display(e,wrap=false){
 if(!isC(e))return R.display(e,wrap);
 const im=R.display(e.im,true);
 const out=zero(e.re)?'i·'+im:R.display(e.re)+' + i·'+im;
 return wrap?'('+out+')':out;
}
function realTreeLimit(e,point='plus',side='two'){
 if(point==='zero'){const local=trigLocalLimit(e,side);if(local)return local;}
 if(point==='plus'||point==='minus'){
  const phaseExpr=point==='minus'?R.simplify(R.substituteNegX(e)):e;
  const r=trigExtrema(phaseExpr,R.limit);
  if(r)return r[0]===r[1]?Number.isFinite(r[0])?{type:'finite',v:r[0]}:{type:'infinity',sign:Math.sign(r[0])}:{type:'nonexistent'};
  if(trigSumPoleSigns(phaseExpr,R.limit))return {type:'nonexistent'};
 }
 const a=asymptoticLimit(e,point,side);
 if(a.type==='complex')return {type:'symbolic',expr:complex(n(a.re),n(a.im))};
 if(a.type==='complexInfinity')return {type:'infinity',sign:1};
 if(a.type!=='unknown')return a;
 const q=R.limit(e,point,side);
 if(point==='plus'&&(q.type==='unknown'||q.type==='nonexistent')){const r=periodicRange(e,R.limit);if(r&&r.every(Number.isFinite))return r[0]===r[1]?{type:'finite',v:r[0]}:{type:'nonexistent'};}
 return q;
}
export function limit(e,point='plus',side='two'){
 if(!isC(e))return realTreeLimit(e,point,side);
 const a=realTreeLimit(e.re,point,side),b=realTreeLimit(e.im,point,side);
 if(a.type==='infinity'||b.type==='infinity')return {type:'infinity',sign:1};
 if(a.type==='nonexistent'||b.type==='nonexistent')return {type:'nonexistent'};
 const val=q=>q.type==='finite'?n(q.v):q.type==='symbolic'?q.expr:null;
 const re=val(a),im=val(b);
 return re&&im?{type:'symbolic',expr:complex(re,im)}:{type:'unknown'};
}
export function oscillatoryLimit(e,kind='sup'){
 e=realRepresentative(simplify(e));
 if(isC(e)||!hasRealTail(e))return {type:'unknown',reason:'realDomain'};
 if(!isC(e)){
  const bounds=trigExtrema(e,R.limit);
  if(bounds){const v=bounds[kind==='sup'?1:0];return Number.isFinite(v)?{type:'finite',v}:{type:'infinity',sign:Math.sign(v)};}
  const poles=trigSumPoleSigns(e,R.limit);
  if(poles){
   if(kind==='sup'&&poles.positive)return {type:'infinity',sign:1};
   if(kind==='inf'&&poles.negative)return {type:'infinity',sign:-1};
   return {type:'unknown'}; // no certified extremum on this side
  }
  const q=asymptoticLimit(e,'plus','two');
  if(q.type==='complexInfinity')return {type:'unknown'};
  if(q.type==='complex')return {type:'unknown',reason:'realDomain'};
  if(q.type==='finite'||q.type==='infinity')return q;
  const r=periodicRange(e,realTreeLimit);
  if(r&&r.every(Number.isFinite))return {type:'finite',v:r[kind==='sup'?1:0]};
  return R.oscillatoryLimit(e,kind);
 }
 return {type:'unknown',reason:'realDomain'};
}
// Complex rank by realification: each complex vector contributes v and i*v.
function terms(e,out=new Map(),c=1){
 if(e.t==='n'){out.set('#1',(out.get('#1')||0)+c*e.v);return out;}
 if(e.t==='a'){e.v.forEach(v=>terms(v,out,c));return out;}
 if(e.t==='m'&&e.v[0]?.t==='n'){
  return terms(e.v.length===2?e.v[1]:R.mul(...e.v.slice(1)),out,c*e.v[0].v);
 }
 const k=R.sig(e);out.set(k,(out.get(k)||0)+c);return out;
}
// A complex basis proportional to a real function has a real representative.
 // Do not project arbitrary complex functions: x+i sin(x) is not x or sin(x).
 export function realRepresentative(e){
  if(!isC(e))return e;
  const [a,b]=pair(e);
  if(zero(a))return b;
  if(zero(b))return a;
  const re=terms(a),im=terms(b);
  const k=[...re.keys()].find(k=>re.get(k)!==0);
  if(k===undefined)return e;
  const ratio=(im.get(k)||0)/re.get(k);
  if(Number.isFinite(ratio)&&equal(b,times(n(ratio),a)))return a;
  return e;
 }
function vector(e){
 const [a,b]=pair(e),re=terms(a),im=terms(b),v=new Map(),w=new Map();
 for(const k of new Set([...re.keys(),...im.keys()])){
  const r=re.get(k)||0,i=im.get(k)||0;
  v.set('r'+k,r);v.set('i'+k,i);w.set('r'+k,-i);w.set('i'+k,r);
 }
 return [v,w];
}
function rank(vs){
 const keys=[...new Set(vs.flatMap(v=>[...v.keys()]))],m=vs.map(v=>keys.map(k=>v.get(k)||0));let r=0;
 for(let j=0;j<keys.length&&r<m.length;j++){
  let p=r;for(let i=r+1;i<m.length;i++)if(Math.abs(m[i][j])>Math.abs(m[p][j]))p=i;
  if(Math.abs(m[p][j])<1e-8)continue;
  [m[r],m[p]]=[m[p],m[r]];const d=m[r][j];
  for(let k=j;k<keys.length;k++)m[r][k]/=d;
  for(let i=r+1;i<m.length;i++){const c=m[i][j];for(let k=j;k<keys.length;k++)m[i][k]-=c*m[r][k];}r++;
 }return r;
}
export function reduceBasis(board){
 board=board.map(e=>realRepresentative(simplify(e)));
 if(!board.some(isC))return R.reduceBasis(board);
 const kept=[],removed=[],vs=[];
 board.forEach((raw,i)=>{const e=simplify(raw),v=vector(e);if(rank([...vs,...v])===rank(vs))removed.push(i);else{kept.push(e);vs.push(...v);}});
 return {kept,removed};
}
// Transform rules. x is the new real argument after each transform.
function scalar(e){
 if(e.t==='m'&&e.v[0]?.t==='n')return [e.v[0].v,R.mul(...e.v.slice(1))];
 return [1,e];
}
function monomial(e,k){
 const [c,b]=scalar(e);
 if(k===0&&b.t==='n')return c*b.v;
 if(k===1&&b.t==='x')return c;
 if(b.t==='p'&&b.b.t==='x'&&b.e===k)return c;
 return null;
}
function degree(e){return e.t==='x'?1:e.t==='p'&&e.b.t==='x'?e.e:e.t==='f'&&e.f==='sqrt'&&e.arg.t==='x'?.5:e.t==='n'&&e.v===1?0:null;}
function gammaHalf(k){
 if(k===0)return 1;
 if(k===-.5)return Math.sqrt(Math.PI);
 if(k===.5)return Math.sqrt(Math.PI)/2;
 if(k>0&&k<=12&&Number.isInteger(k*2))return k*gammaHalf(k-1);
 return null;
}
function expMonomial(e){
 const factors=e.t==='m'?e.v:[e];
 const exp=factors.filter(v=>v.t==='f'&&v.f==='exp');
 if(exp.length!==1)return null;
 const rest=R.simplify(R.mul(...factors.filter(v=>v!==exp[0])));
 const [c,term]=scalar(rest),p=degree(term);
 if(p===null)return null;
 const a=monomial(exp[0].arg,1),q=monomial(exp[0].arg,2);
 return {c,p,a,q};
}
function linear(e,op){
 e=simplify(e);
 if(isC(e))return add(op(e.re),mul(complex(Z(),O()),op(e.im)));
 if(e.t==='a')return add(...e.v.map(op));
 const [c,b]=scalar(e);
 if(c!==1)return mul(n(c),op(b));
 if(zero(e))return Z();
 return null;
}
function shifted(a){return plus(X(),n(-a));}
function expTrig(e){
 const factors=e.t==='m'?e.v:[e];let a=0,b=null,kind=null;
 for(const factor of factors){
  if(factor.t!=='f')return null;
  if(factor.f==='exp'){const k=monomial(factor.arg,1);if(k===null)return null;a+=k;}
  else if(['sin','cos','sinh','cosh'].includes(factor.f)&&kind===null){b=monomial(factor.arg,1);if(b===null)return null;kind=factor.f;}
  else return null;
 }
 return kind?{a,b,kind}:null;
}
function lap(e){
 const l=linear(e,lap);if(l!==null)return l;
 const x=X(),p=degree(e),g=p!==null?gammaHalf(p):null;
 const sinc=sincParts(e);if(sinc)return times(n(sinc.coef),F('atan',quotient(n(sinc.b),shifted(sinc.a))));
 if(g!==null)return times(n(g),power(x,-p-1));
 if(e.t==='n')return quotient(e,x);
 const t=expTrig(e);if(t){const y=shifted(t.a),hyper=t.kind==='sinh'||t.kind==='cosh',den=plus(power(y,2),n((hyper?-1:1)*t.b*t.b));return quotient(t.kind==='sin'||t.kind==='sinh'?n(t.b):y,den);}
 const m=expMonomial(e);
 if(m&&m.a!==null){const g=gammaHalf(m.p);if(g!==null)return times(n(m.c*g),power(shifted(m.a),-m.p-1));}
 if(e.t==='f'&&['sin','cos'].includes(e.f)){
  const a=monomial(e.arg,1);
  if(a!==null&&a!==0)return quotient(e.f==='sin'?n(a):x,plus(power(x,2),n(a*a)));
 }
 if(e.t==='f'&&e.f==='sqrt'&&e.arg.t==='x')return times(n(Math.sqrt(Math.PI)/2),power(x,-1.5));
 if(e.t==='f'&&e.f==='log'&&e.arg.t==='x')return quotient(times(n(-1),plus(n(.5772156649015329),F('log',x))),x);
 fail('このラプラス変換の収束または閉じた結果を確定できません');
}
function invLap(e){
 const l=linear(e,invLap);if(l!==null)return l;
 const x=X();
 if(e.t==='p'&&e.e<0){
  let a=null;if(e.b.t==='x')a=0;
  else if(e.b.t==='a'){
   const v=e.b.v.find(t=>t.t==='x'),c=e.b.v.find(t=>t.t==='n');
   if(v&&c&&e.b.v.length===2)a=-c.v;
  }
  const p=-e.e-1,g=gammaHalf(p);
  if(a!==null&&g!==null)return times(n(1/g),power(x,p),F('exp',times(n(a),x)));
 }
 for(const k of [1,2,3,4,5]){
  const den=plus(power(x,2),n(k*k));
  if(equal(e,power(den,-1)))return times(n(1/k),F('sin',times(n(k),x)));
  if(equal(e,quotient(x,den)))return F('cos',times(n(k),x));
 }
 fail('この逆ラプラス変換は未対応です');
}
function fourier(e){
 const l=linear(e,fourier);if(l!==null)return l;
 const x=X(),m=expMonomial(e);
 if(m&&m.q!==null&&m.q<0&&[0,1].includes(m.p)){
  const a=-m.q,gaussian=times(n(m.c*Math.sqrt(Math.PI/a)),F('exp',times(n(-1/(4*a)),power(x,2))));
  return m.p===0?gaussian:mul(complex(Z(),n(-1/(2*a))),x,gaussian);
 }
 if(e.t==='p'&&e.e<-.5){
  const den=quadraticParts(e.b),k=-e.e;
  if(den&&den.a>0&&den.b===0&&den.c>0&&Number.isInteger(2*k)&&k<=12){
   const g=gammaHalf(k-1),h=gammaHalf(k-1.5);
   if(g!==null&&h!==null)return n(Math.sqrt(Math.PI)*h/(2*g*Math.sqrt(den.a)*den.c**(k-.5)));
  }
 }
 const em=exponentialSequence(e);
 if(em&&em.a<0&&em.p>=0&&Number.isInteger(em.p)){
  const g=gammaHalf(em.p);if(g!==null)return n(em.c*Math.exp(em.b)*g/(-em.a)**(em.p+1));
 }
 if(e.t==='f'&&e.f==='exp'){
  const [c,b]=scalar(e.arg);
  if(c<0&&b.t==='f'&&b.f==='abs'&&b.arg.t==='x'){
   const a=-c;return quotient(n(2*a),plus(n(a*a),power(x,2)));
  }
 }
 // A/(x^2+a^2), using actual positive constant in the denominator.
 if(e.t==='p'&&e.e===-1&&e.b.t==='a'){
  const q=e.b.v.find(t=>t.t==='p'&&t.b.t==='x'&&t.e===2),c=e.b.v.find(t=>t.t==='n');
  if(q&&c&&c.v>0&&e.b.v.length===2){const a=Math.sqrt(c.v);return times(n(Math.PI/a),F('exp',times(n(-a),F('abs',x))));}
 }
 fail('通常関数としてのフーリエ変換を確定できません（超関数は対象外）');
}
// x^p/(x²+a²)^k with p>=0 integer and p<2k-1.
// The positive quadratic has no real pole and the beta integral converges.
function betaQuadratic(e){
 const fs=e.t==='m'?e.v:[e];
 let p=0,k=null,a=null,scale=1;
 for(const term of fs){
  if(term.t==='n'){scale*=term.v;continue;}
  const degreeX=degree(term);
  if(degreeX!==null){p+=degreeX;continue;}
  if(k!==null||term.t!=='p'||!Number.isInteger(term.e)||term.e>=0||term.b.t!=='a')return null;
  const q=term.b.v.find(t=>t.t==='p'&&t.b.t==='x'&&t.e===2),c=term.b.v.find(t=>t.t==='n');
  if(!q||!c||c.v<=0||term.b.v.length!==2)return null;
  k=-term.e;a=Math.sqrt(c.v);
 }
 if(k===null||!Number.isInteger(p)||p<0||p>=2*k-1)return null;
 const u=gammaHalf((p-1)/2),v=gammaHalf(k-(p+1)/2-1),w=gammaHalf(k-1);
 if(u===null||v===null||w===null)return null;
 const value=scale*a**(p+1-2*k)*u*v/(2*w);return Number.isFinite(value)?n(value):null;
}
function sincParts(e){
 const fs=e.t==='m'?e.v:[e];let b=null,a=0,reciprocal=false,coef=1;
 for(const t of fs){
  if(t.t==='n'){coef*=t.v;continue;}
  if(t.t==='p'&&t.b.t==='x'&&t.e===-1&&!reciprocal){reciprocal=true;continue;}
  if(t.t==='f'&&t.f==='sin'&&b===null){b=monomial(t.arg,1);if(b===null)return null;continue;}
  if(t.t==='f'&&t.f==='exp'){const q=monomial(t.arg,1);if(q===null)return null;a+=q;continue;}
  return null;
 }
 return b!==null&&reciprocal?{a,b,coef}:null;
}
function halfIntegral(e){
 const l=linear(e,halfIntegral);if(l!==null)return l;
 const x=X(),m=expMonomial(e);
 const beta=betaQuadratic(e);if(beta!==null)return beta;
 const sinc=sincParts(e);if(sinc&&sinc.a<=0)return n(sinc.coef*(sinc.a===0?Math.sign(sinc.b)*Math.PI/2:Math.atan(sinc.b/-sinc.a)));
 const t=expTrig(e);if(t){const hyper=t.kind==='sinh'||t.kind==='cosh';if(t.a<0&&(!hyper||-t.a>Math.abs(t.b))){const d=t.a*t.a+(hyper?-1:1)*t.b*t.b;return n((t.kind==='sin'||t.kind==='sinh'?t.b:-t.a)/d);}}
 if(m&&m.a!==null&&m.a<0){const g=gammaHalf(m.p);if(g!==null)return n(m.c*g/(-m.a)**(m.p+1));}
 if(m&&m.q!==null&&m.q<0&&m.p>=0&&Number.isInteger(m.p)){
  const g=gammaHalf((m.p-1)/2);if(g!==null)return n(m.c*g/(2*(-m.q)**((m.p+1)/2)));
 }
 if(equal(e,quotient(F('sin',x),x)))return n(Math.PI/2);
 if(e.t==='p'&&e.e===-1&&e.b.t==='a'){
  const q=e.b.v.find(t=>t.t==='p'&&t.b.t==='x'&&t.e===2),c=e.b.v.find(t=>t.t==='n');
  if(q&&c&&c.v>0&&e.b.v.length===2)return n(Math.PI/(2*Math.sqrt(c.v)));
 }
 if(e.t==='f'&&e.f==='exp'){
  const [c,b]=scalar(e.arg);if(c<0&&b.t==='f'&&b.f==='abs'&&b.arg.t==='x')return n(-1/c);
 }
 fail('広義積分の収束と値を確定できません');
}
// Conservative continuity/real-domain proof on an open half-axis. A sign
// mask is an enclosure, not numerical sampling. Unknown domain => reject.
const NEG=1,ZER=2,POS=4,ANY=7;
const signs=m=>[-1,0,1].filter((_,i)=>m&(1<<i));
const bit=s=>1<<(s+1);
function signCombine(a,b,product){
 let out=0;
 for(const u of signs(a))for(const v of signs(b)){
  if(product)out|=bit(u*v);
  else out|=u*v===-1?ANY:bit(Math.sign(u+v));
 }
 return out;
}
function continuousSign(e,side){
 if(!e)return 0;
 switch(e.t){
 case 'n':return Number.isFinite(e.v)?bit(Math.sign(e.v)):0;
 case 'x':return side==='plus'?POS:NEG;
 case 'a':case 'm':{
  let mask=e.t==='a'?ZER:POS;
  for(const v of e.v){const q=continuousSign(v,side);if(!q)return 0;mask=signCombine(mask,q,e.t==='m');}
  return mask;
 }
 case 'p':{
  const m=continuousSign(e.b,side),k=e.e;
  if(!m||!Number.isFinite(k)||k<0&&(m&ZER))return 0;
  if(!Number.isInteger(k)){
   if(m&NEG)return 0;
   return (m&POS?POS:0)|(m&ZER?ZER:0);
  }
  if(k===0)return POS;
  return k%2===0?((m&(NEG|POS)?POS:0)|(m&ZER?ZER:0)):m;
 }
 case 'f':{
  const m=continuousSign(e.arg,side);if(!m)return 0;
  switch(e.f){
   case 'exp':case 'cosh':return POS;
   case 'abs':return (m&(NEG|POS)?POS:0)|(m&ZER?ZER:0);
   case 'sqrt':return m&NEG?0:m;
   case 'log':return m===POS?ANY:0;
   case 'logabs':return m&ZER?0:ANY;
   case 'sign':return m===NEG||m===ZER||m===POS?m:0;
   case 'sinh':case 'tanh':case 'atan':case 'asinh':case 'erf':case 'erfi':return m;
   case 'sin':case 'cos':case 'Si':case 'Shi':case 'FresnelS':case 'FresnelC':return ANY;
   case 'Ei':return m&ZER?0:ANY;
   case 'Ci':case 'Chi':return m===POS?ANY:0;
   default:return 0;
  }
 }
 default:return 0;
 }
}
function assertHalfDomain(e,side='plus'){
 if(!continuousSign(e,side))fail('積分区間内の特異点・実数定義域を確認できません');
}
function constantTree(e){
 if(!e)return false;
 if(e.t==='n')return Number.isFinite(e.v);
 if(e.t==='complex')return constantTree(e.re)&&constantTree(e.im);
 if(e.t==='a'||e.t==='m')return e.v.every(constantTree);
 if(e.t==='p')return Number.isFinite(e.e)&&constantTree(e.b);
 if(e.t==='f')return constantTree(e.arg);
 return false;
}
function boundaryValue(e,point,side='plus'){
 const q=limit(e,point,side);
 if(q.type==='finite'&&Number.isFinite(q.v))return n(q.v);
 if(q.type==='symbolic'&&constantTree(q.expr))return q.expr;
 fail('広義積分の境界で有限な収束値を確定できません');
}
const minus=(a,b)=>simplify(add(a,linearScale(b,-1)));
function primitiveOn(e,side='plus'){
 const p=integrate(e,0);assertHalfDomain(p,side);return p;
}
// Avoid subtracting infinities. Each side of zero is evaluated separately.
// For variable bounds on a half-axis, the existing game convention stores
// the formula on its connected branch without retaining a domain annotation.
function positiveIntegral(e,mode){
 assertHalfDomain(e);
 if(mode==='zeroPlus'){
  try{return halfIntegral(e);}catch(err){if(!(err instanceof R.Unsupported))throw err;}
 }
 const p=primitiveOn(e);
 switch(mode){
  case 'zeroPlus':return minus(boundaryValue(p,'plus'),boundaryValue(p,'zero','plus'));
  case 'onePlus':return minus(boundaryValue(p,'plus'),compose(p,n(1)));
  case 'xPlus':return minus(boundaryValue(p,'plus'),p);
  default:fail('未対応の積分区間');
 }
}
// Sign enclosure on the open interval (0,1). Endpoint integrability
// is proved separately by one-sided limits of the primitive.
function unitSign(e){
 if(e.t==='n')return Number.isFinite(e.v)?bit(Math.sign(e.v)):0;
 if(e.t==='x')return POS;
 if(e.t==='a'){
  const a=affineParts(e);
  if(a){const l=a.b,r=a.a+a.b;if(l>=0&&r>=0&&(l>0||r>0))return POS;if(l<=0&&r<=0&&(l<0||r<0))return NEG;if(l===0&&r===0)return ZER;}
  let m=ZER;for(const t of e.v){const z=unitSign(t);if(!z)return 0;m=signCombine(m,z,false);}return m;
 }
 if(e.t==='m'){let m=POS;for(const t of e.v){const z=unitSign(t);if(!z)return 0;m=signCombine(m,z,true);}return m;}
 if(e.t==='p'){const m=unitSign(e.b),p=e.e;if(!m||p<0&&(m&ZER)||!Number.isInteger(p)&&(m&NEG))return 0;return p===0?POS:Number.isInteger(p)&&p%2!==0?m:(m&(NEG|POS)?POS:0)|(m&ZER?ZER:0);}
 if(e.t==='f'){const m=unitSign(e.arg);if(!m)return 0;
  if(['exp','cosh'].includes(e.f))return POS;
  if(e.f==='sqrt')return m&NEG?0:m;
  if(e.f==='abs')return (m&(NEG|POS)?POS:0)|(m&ZER?ZER:0);
  if(e.f==='log')return m===POS?ANY:0;
  if(e.f==='logabs')return m&ZER?0:ANY;
  if(['sin','cos','atan','sinh','tanh','erf','erfi','Si','FresnelS','FresnelC'].includes(e.f))return ANY;
 }
 return 0;
}
function affineParts(e){
 try{
  const a=simplify(derivative(e));if(a.t!=='n')return null;
  const b=simplify(compose(e,n(0)));if(b.t!=='n')return null;
  if(!equal(e,plus(times(a,X()),b)))return null;
  return {a:a.v,b:b.v};
 }catch(error){if(error instanceof R.Unsupported||error instanceof RangeError)return null;throw error;}
}
function unitIntegral(e){
 const x=X(),oneMinus=plus(O(),times(n(-1),x));
 if(equal(e,power(oneMinus,-.5)))return n(2);
 if(equal(e,power(plus(O(),times(n(-1),power(x,2))),-.5)))return n(Math.PI/2);
 if(!unitSign(e))fail('区間 (0,1) の定義域を証明できません');
 const p=integrate(e,0);
 if(!unitSign(p))fail('区間内の原始関数の定義域を証明できません');
 const right=boundaryValue(compose(p,plus(x,O())),'zero','minus');
 return minus(right,boundaryValue(p,'zero','plus'));
}
export function intervalIntegral(e,mode){
 e=simplify(e);
 if(isC(e))return complex(intervalIntegral(e.re,mode),intervalIntegral(e.im,mode));
 const reflect=()=>simplify(substituteNegX(e));
 switch(mode){
  case 'unit':return unitIntegral(e);
  case 'zeroPlus':case 'onePlus':case 'xPlus':return positiveIntegral(e,mode);
  case 'minusZero':return positiveIntegral(reflect(),'zeroPlus');
  case 'minusX':return simplify(substituteNegX(positiveIntegral(reflect(),'xPlus')));
  case 'all':return simplify(add(positiveIntegral(e,'zeroPlus'),positiveIntegral(reflect(),'zeroPlus')));
  case 'symmetricX':{
   // Both improper integrals at 0 must exist independently. Never use a
   // Cauchy principal value for a divergent odd integrand.
   assertHalfDomain(e,'plus');assertHalfDomain(e,'minus');
   const p=primitiveOn(e,'plus');assertHalfDomain(p,'minus');
   const left=boundaryValue(p,'zero','minus'),right=boundaryValue(p,'zero','plus');
   if(!equal(left,right))fail('原始関数の左右の境界値を一致させられません');
   return minus(p,simplify(substituteNegX(p)));
  }
  default:fail('未対応の積分区間');
 }
}

export function advancedOperation(id,e,interval){
 e=simplify(e);
 switch(id){
  case 'EXP_OP':return fn('exp',e);
  case 'SQUARE':return pow(e,2);
  case 'INT_HALF':return intervalIntegral(e,interval??'zeroPlus');
  case 'INT_ALL':return intervalIntegral(e,interval??'all');
  case 'LAPLACE':return lap(e);
  case 'INV_LAPLACE':return invLap(e);
  case 'FOURIER':return fourier(e);
  case 'INV_FOURIER':return mul(n(1/(2*Math.PI)),substituteNegX(fourier(e)));
  default:fail('未対応の演算カード');
 }
}

// Restricted, proven transform identities. The output variable is x.
// Dirichlet/alternating/odd series of a monomial are continued by their
// named special function, not by sampling a divergent numerical sum.
export function researchTransform(e,mode){
 e=simplify(e);
 const x=X();
 if(Object.hasOwn(researchPoints,mode)){
  if(e.t!=='f'||!specialNames.includes(e.f))fail('Evaluation requires a supported special function.');
  const a=compose(e.arg,n(researchPoints[mode]));
  const v=a.t==='n'?exactSpecial(e.f,a.v):undefined;
  if(v===undefined)fail('No certified special value at this point.');
  return n(v);
 }
 if(isC(e))fail('This transform requires a supported real kernel.');
 if(mode==='dirichletSum'&&equal(e,power(x,-2)))return n(Math.PI**2/6);
 if(mode==='alternatingSum'&&equal(e,power(x,-1)))return n(Math.LN2);
 if(mode==='oddSum'&&equal(e,power(x,-1)))return n(Math.PI/4);
 if(['dirichlet','alternating','odd'].includes(mode)){
  const [c,b]=scalar(e),p=degree(b);
  if(p===null||!Number.isInteger(p)||Math.abs(p)>8)fail('Series requires a monomial kernel.');
  return mul(n(c),fn(({dirichlet:'Zeta',alternating:'Eta',odd:'DirichletBeta'})[mode],add(x,n(-p))));
 }
 if(mode==='mellin'){
  const m=expMonomial(e);
  if(m&&m.a===-1&&m.p!==null)return mul(n(m.c),fn('Gamma',add(x,n(m.p))));
  if(equal(e,F('exp',times(n(-1),x))))return fn('Gamma',x);
  fail('No certified Mellin transform for this kernel.');
 }
 if(mode==='beta'){
  const target=power(plus(n(1),times(n(-1),x)),-.5);
  if(equal(e,target))return fn('BetaHalf',x);
  fail('Beta integral requires the kernel 1/sqrt(1-x).');
 }
 fail('Unsupported research operation.');
}

// Generic operators expose only the mathematical operation, never a goal name.
// The two weighted modes use a fixed n^(-x) kernel; the symbolic AST remains univariate.
// Structural recognizers for certified series and transform kernels.
function quadraticParts(e){
 try{
  const d=simplify(derivative(e)),dd=simplify(derivative(d));
  if(dd.t!=='n')return null;
  const a=dd.v/2,b=simplify(compose(d,Z())),c=simplify(compose(e,Z()));
  if(b.t!=='n'||c.t!=='n'||!equal(e,plus(times(n(a),power(X(),2)),times(b,X()),c)))return null;
  return {a,b:b.v,c:c.v};
 }catch(error){if(error instanceof R.Unsupported||error instanceof RangeError)return null;throw error;}
}
function exponentialSequence(e){
 const factors=e.t==='m'?e.v:[e],ex=factors.filter(v=>v.t==='f'&&v.f==='exp');if(ex.length!==1)return null;
 const ab=affineParts(ex[0].arg);if(!ab)return null;
 const rest=times(...factors.filter(v=>v!==ex[0])),[c,b]=scalar(rest),p=degree(b);
 return p===null?null:{...ab,c,p};
}
function geometricMoment(q,p){
 if(!(Math.abs(q)<1)||!Number.isInteger(p)||p<0||p>6)fail('幾何級数の収束・次数条件を満たしません');
 const coefficients=[[1],[1],[1,1],[1,4,1],[1,11,11,1],[1,26,66,26,1],[1,57,302,302,57,1]][p];
 return q*coefficients.reduce((s,v,i)=>s+v*q**i,0)/(1-q)**(p+1);
}
function shiftedSeries(a,k,alt){
 if(!Number.isInteger(a)||a<0||a>16||!Number.isInteger(k)||(alt?k<=0:k<=1))return undefined;
 const v=exactSpecial(alt?'Eta':'Zeta',k);if(v===undefined)return undefined;
 let tail=v;for(let j=1;j<=a;j++)tail-=(alt&&j%2===0?-1:1)/j**k;
 return alt&&a%2?-tail:tail;
}
export function sigmaTransform(e,mode){
 e=simplify(e);const x=X();
 if(!['sum','alternating','weighted','weightedAlternating','powerSum','powerAlternating'].includes(mode))fail('Select a series mode.');
 const weighted=mode.startsWith('weighted'),alt=mode==='alternating'||mode==='weightedAlternating',parameterPower=mode==='powerSum'||mode==='powerAlternating';
 if(zero(e))return Z();
 if(parameterPower){
  if(isC(e))fail('複素数のパラメータ級数は枝の指定が必要です');
  const alternating=mode==='powerAlternating',[c,b]=scalar(e),p=degree(b);
  const amp=c>0?F('exp',times(n(Math.log(c)),x)):null;
  const odd=power(plus(times(n(2),x),n(-1)),-1);
  if(amp&&alternating&&equal(b,odd))return times(amp,fn('DirichletBeta',x));
  if(amp&&p!==null&&p!==0)return times(amp,fn(alternating?'Eta':'Zeta',times(n(-p),x)));
  const em=exponentialSequence(e);
  if(em&&em.p===0&&em.a!==0&&em.c>0){
   const q=F('exp',times(n(em.a),x)),top=F('exp',times(n(Math.log(em.c)+em.a+em.b),x));
   return quotient(top,plus(O(),times(n(alternating?1:-1),q)));
  }
  fail('No certified parameter-power series for this kernel.');
 }
 // Linearity: each component must independently admit a convergent sum
 // or a common right-half-plane of absolute convergence.
 if(isC(e))return complex(sigmaTransform(e.re,mode),sigmaTransform(e.im,mode));
 if(e.t==='a')return plus(...e.v.map(v=>sigmaTransform(v,mode)));
 if(e.t==='n'){
  if(weighted)return times(e,fn(alt?'Eta':'Zeta',x));
  fail('非零定数列の無限級数は収束しません');
 }
 const [c,b]=scalar(e),p=degree(b);
 if(c!==1)return times(n(c),sigmaTransform(b,mode));
 if(p!==null&&Math.abs(p)<=16){
  if(weighted)return fn(alt?'Eta':'Zeta',plus(x,n(-p)));
  if(alt?p<0:p<-1){const v=exactSpecial(alt?'Eta':'Zeta',-p);if(v!==undefined)return n(v);}
 }
 if(weighted)fail('この重み付き級数の特殊関数表示は未対応です');
 const odd=power(plus(times(n(2),x),n(-1)),-1);
 if(b.t==='p'&&b.e<0){
  const ab=affineParts(b.b),k=-b.e;
  if(ab&&ab.a>0&&ab.b>=0){const v=shiftedSeries(ab.b/ab.a,k,alt);if(v!==undefined)return n(v/ab.a**k);}
  if(ab&&ab.a>0&&ab.b===-ab.a/2&&alt&&[1,3,5,7].includes(k)){
   const v=exactSpecial('DirichletBeta',k);if(v!==undefined)return n(v*(2/ab.a)**k);
  }
 }
 if(alt&&equal(e,odd))return n(Math.PI/4);
 const em=exponentialSequence(e);
 if(em&&em.a<0&&em.p>=0&&Number.isInteger(em.p)){
  const q=Math.exp(em.a)*(alt?-1:1);return n((alt?-1:1)*em.c*Math.exp(em.b)*geometricMoment(q,em.p));
 }
 const t=expTrig(e);
 if(t&&t.a<0&&['sin','cos'].includes(t.kind)){
  const r=Math.exp(t.a)*(alt?-1:1),u=r*Math.cos(t.b),v=r*Math.sin(t.b),den=(1-u)**2+v*v;
  return n((alt?-1:1)*(t.kind==='sin'?v:(u-u*u-v*v))/den);
 }
 const q=(e.t==='p'||e.t==='m')?quadraticParts(simplify(power(e,-1))):null;
 if(q&&q.a>0){
  if(q.b===0&&q.c>0){
   const a=Math.sqrt(q.c/q.a),z=Math.PI*a;
   return n((alt?1-z/Math.sinh(z):z/Math.tanh(z)-1)/(2*q.a*a*a));
  }
  const disc=q.b*q.b-4*q.a*q.c;
  if(disc>0){
   const a=(q.b-Math.sqrt(disc))/(2*q.a),b=(q.b+Math.sqrt(disc))/(2*q.a);
   if(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b<=16){
    let sum=0;
    if(alt)sum=shiftedSeries(a,1,true)-shiftedSeries(b,1,true);
    else for(let k=a+1;k<=b;k++)sum+=1/k;
    return n(sum/(q.a*(b-a)));
   }
  }
 }
 fail('No certified convergent series value or transform for this kernel.');
}
export function parameterIntegral(e,mode){
 e=simplify(e);const x=X();
 const l=linear(e,v=>parameterIntegral(v,mode));if(l!==null)return l;
 if(mode==='weightedInfinite'){
  const m=expMonomial(e),em=exponentialSequence(e);
  if(em&&em.a<0&&Math.abs(em.p)<=16){
   const u=plus(x,n(em.p));
   return times(n(em.c*Math.exp(em.b)),F('exp',times(n(-Math.log(-em.a)),u)),fn('Gamma',u));
  }
  if(m&&m.q<0&&Math.abs(m.p)<=16){
   const u=times(n(.5),plus(x,n(m.p)));
   return times(n(m.c/2),F('exp',times(n(-Math.log(-m.q)),u)),fn('Gamma',u));
  }
  return researchTransform(e,'mellin');
 }
 if(mode==='weightedUnit'){
  const [c,b]=scalar(e),p=degree(b);
  if(e.t==='n')return quotient(e,x);
  if(p!==null)return quotient(n(c),plus(x,n(p)));
  const oneMinus=plus(O(),times(n(-1),x)),factors=e.t==='m'?e.v:[e];
  const beta=factors.find(v=>equal(v,power(oneMinus,-.5))||equal(v,oneMinus)||v.t==='p'&&equal(v.b,oneMinus)&&Number.isInteger(v.e)&&v.e>=0&&v.e<=8);
  if(beta){
   const rest=times(...factors.filter(v=>v!==beta)),[k,r]=scalar(rest),d=degree(r);
   if(d!==null){
    const u=plus(x,n(d));
    if(equal(beta,power(oneMinus,-.5)))return times(n(k),fn('BetaHalf',u));
    const j=equal(beta,oneMinus)?1:beta.e;
    let top=k,den=u;for(let i=1;i<=j;i++){top*=i;den=times(den,plus(u,n(i)));}
    return quotient(n(top),den);
   }
  }
  if(e.t==='f'&&e.f==='log'&&e.arg.t==='x')return times(n(-1),power(x,-2));
  return researchTransform(e,'beta');
 }
 fail('Unsupported weighted integral.');
}
export function evaluateAt(e,a){
 if(!Number.isFinite(a))fail('Select a finite substitution point.');
 const value=simplify(compose(e,n(a)));
 const numeric=v=>v?.t==='n'&&Number.isFinite(v.v);
 if(numeric(value)||isC(value)&&numeric(value.re)&&numeric(value.im))return value;
 fail('The substituted value is not certified by the symbolic engine.');
}

// Explicit complex operations on the stored complex-valued function.
export function complexOperation(e,mode){
 e=simplify(e);const [a,b]=pair(e);
 switch(mode){
 case 'real':return a;
 case 'imag':return b;
 case 'conjugate':return complex(a,times(n(-1),b));
 case 'modulus':return modulus(a,b);
 case 'argument':{
  if(!isC(e))fail('Argument requires an explicitly complex function.');
  const log=fn('log',e);return isC(log)?log.im:Z();
 }
 case 'diffPlusI':case 'diffMinusI':return add(derivative(e),mul(complex(Z(),n(mode==='diffPlusI'?1:-1)),e));
 default:fail('Unsupported complex operation.');
 }
}
// Only certify entire expressions in the current real/imaginary representation.
// Real-root/sign/log/abs nodes cannot be assumed to be holomorphic.
function entire(e){
 if(!e)return false;
 if(e.t==='n'||e.t==='x')return true;
 if(isC(e))return entire(e.re)&&entire(e.im);
 if(e.t==='a'||e.t==='m')return e.v.every(entire);
 if(e.t==='p')return Number.isInteger(e.e)&&e.e>=0&&entire(e.b);
 return e.t==='f'&&['exp','sin','cos','sinh','cosh'].includes(e.f)&&entire(e.arg);
}
let poleKernels=null;
export function pathIntegral(e,mode){
 e=simplify(e);const x=X();
 if(['lineReal','lineImag','lineDiag'].includes(mode)){
  if(mode==='lineReal'&&!entire(e)){
   if(isC(e))return complex(pathIntegral(e.re,mode),pathIntegral(e.im,mode));
   assertHalfDomain(e,'plus');const p=primitiveOn(e,'plus');return minus(p,boundaryValue(p,'zero','plus'));
  }
  if(!entire(e))fail('Line integral requires a certified entire integrand.');
  const p=integrate(e,0);
  if(!entire(p))fail('No certified entire primitive.');
  const endpoint=mode==='lineReal'?x:complex(mode==='lineDiag'?x:Z(),x);
  return add(compose(p,endpoint),linearScale(compose(p,Z()),-1));
 }
 const r=({circleHalf:.5,circleOne:1,circleTwo:2})[mode];
 if(!r)fail('Select a supported path.');
 // Certify simple poles only; do not offer unconditional annihilation of
 // entire functions with this card. The normalized reciprocal is matched
 // symbolically, not by sampled points.
 if(!poleKernels){
  poleKernels=new Map();
  for(const a of [-2,-1,-.5,0,.5,1,2])for(const b of [-2,-1,-.5,0,.5,1,2]){
   const kernel=simplify(div(O(),complex(add(x,n(-a)),n(-b))));
   poleKernels.set(JSON.stringify(kernel),Math.hypot(a,b));
  }
 }
 const distance=poleKernels.get(JSON.stringify(e));
 if(distance!==undefined){
  if(Math.abs(distance-r)<1e-12)fail('A pole lies on the contour.');
  return distance<r?complex(Z(),n(2*Math.PI)):Z();
 }
 fail('Contour integral requires a certified simple pole.');
}
