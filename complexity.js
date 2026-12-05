// Formula load counts mathematical symbols rather than implementation nodes.
// One point per number, variable, arithmetic operation, exponent and function.
// Implicit multiplication counts too; brackets, whitespace and numeric signs do not.
export const SHORT_THRESHOLD=32;
export function formulaLoad(e){
 if(!e)return 0;
 switch(e.t){
 case 'n':case 'x':return 1;
 case 'a':case 'm':return e.v.reduce((s,v)=>s+formulaLoad(v),0)+Math.max(0,e.v.length-1);
 case 'p':return e.e===1?formulaLoad(e.b):e.e===.5?1+formulaLoad(e.b):e.e===-1?2+formulaLoad(e.b):e.e===-.5?3+formulaLoad(e.b):2+formulaLoad(e.b)+(e.e<0?2:0);
 case 'f':return formulaLoad(e.arg)+(e.f==='exp'?2:1)+(/D[1-9][0-9]*$/.test(e.f)?1:0)+(e.f==='BetaHalf'?1:0);
 case 'complex':{
  const hasReal=!(e.re.t==='n'&&e.re.v===0),unit=e.im.t==='n'&&Math.abs(e.im.v)===1;
  return (hasReal?formulaLoad(e.re)+1:0)+(unit?1:formulaLoad(e.im)+2);
 }
 case 'D':case 'I':case 'L':return 2+formulaLoad(e.arg);
 default:return 1;
 }
}
