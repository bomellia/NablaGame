// Closed-form identities only; numerical plotting never participates in rank/awakenings.
export function exactSpecial(name,x){
 if(!Number.isFinite(x))return undefined;
 switch(name){
 case 'Zeta':if(x===2)return Math.PI**2/6;if(x===4)return Math.PI**4/90;if(x===6)return Math.PI**6/945;if(x===8)return Math.PI**8/9450;if(x===0)return -.5;if(x===-1)return -1/12;if(x<0&&Number.isInteger(x/2))return 0;break;
 case 'Eta':if(x===1)return Math.LN2;if(x===0)return .5;if(x===2)return Math.PI**2/12;if(x===4)return 7*Math.PI**4/720;if(x===6)return 31*Math.PI**6/30240;if(x===8)return 127*Math.PI**8/1209600;if(x<0&&Number.isInteger(x/2))return 0;break;
 case 'DirichletBeta':if(x===1)return Math.PI/4;if(x===3)return Math.PI**3/32;if(x===5)return 5*Math.PI**5/1536;if(x===7)return 61*Math.PI**7/184320;if(x===0)return .5;break;
 case 'Gamma':if(x===.5)return Math.sqrt(Math.PI);if(x>0&&x<=16&&Number.isInteger(x*2)){let a=x,v=1;while(a>1){a--;v*=a;}return v*(a===.5?Math.sqrt(Math.PI):1);}break;
 case 'BetaHalf':if(x>0&&x<=16&&Number.isInteger(x*2)){let a=x,v=1;while(a>1){a--;v*=a/(a+.5);}return v*(a===.5?Math.PI:2);}break;
 case 'PolyLog2':if(x===0)return 0;if(x===1)return Math.PI**2/6;if(x===-1)return -(Math.PI**2)/12;break;
 case 'PolyLog3':if(x===0)return 0;break;
 }
 return undefined;
}
export const specialNames=['Zeta','Eta','DirichletBeta','Gamma','BetaHalf','PolyLog2','PolyLog3','Digamma'];
export const researchOptions=[
 ['dirichletSum','BASEL SUM'],['alternatingSum','ALTERNATING SUM'],['oddSum','LEIBNIZ SUM'],['mellin','MELLIN'],['dirichlet','DIRICHLET SERIES'],['alternating','ALTERNATING SERIES'],['odd','ODD ALTERNATING SERIES'],['beta','BETA INTEGRAL'],
 ['valueZero','AT 0'],['valueHalf','AT 1/2'],['valueOne','AT 1'],['valueTwo','AT 2'],['valueThree','AT 3'],['valueMinusTwo','AT −2']
];
export const complexOptions=[['conjugate','CONJUGATE'],['modulus','MODULUS'],['argument','ARGUMENT'],['real','REAL PART'],['imag','IMAGINARY PART']];
export const pathOptions=[['lineReal','0 → x'],['lineImag','0 → ix'],['lineDiag','0 → (1+i)x'],['circleHalf','CIRCLE r=1/2'],['circleOne','CIRCLE r=1'],['circleTwo','CIRCLE r=2']];
export const researchPoints={valueZero:0,valueHalf:.5,valueOne:1,valueTwo:2,valueThree:3,valueMinusTwo:-2};
export const ACHIEVEMENTS=Object.freeze({
 zeta4:{name:'EULER ZETA IV',latex:'\\zeta(4)=\\frac{\\pi^4}{90}'},
 eta2:{name:'ETA SQUARE',latex:'\\eta(2)=\\frac{\\pi^2}{12}'},
 beta3:{name:'DIRICHLET BETA III',latex:'\\beta(3)=\\frac{\\pi^3}{32}'},
 gamma3:{name:'GAMMA FACTORIAL',latex:'\\Gamma(3)=2!'},
 zetaNeg1:{name:'ZETA CONTINUATION',latex:'\\zeta(-1)=-\\frac1{12}'},
 cauchyReal:{name:'CAUCHY REAL INTEGRAL',latex:'\\int_{-\\infty}^{\\infty}\\frac{dt}{1+t^2}=\\pi'},
 fresnelSin:{name:'FRESNEL SINE',latex:'\\int_0^\\infty\\sin(t^2)dt=\\sqrt{\\frac\\pi8}'},
 laplaceSin:{name:'LAPLACE SINE',latex:'\\mathcal L[\\sin t](x)=\\frac1{1+x^2}'},
 laplaceCos:{name:'LAPLACE COSINE',latex:'\\mathcal L[\\cos t](x)=\\frac{x}{1+x^2}'},
 expLimit:{name:'EXPONENTIAL LIMIT',latex:'\\lim_{x\\to0}\\frac{e^x-1}{x}=1'},
 cosLimit:{name:'COSINE LIMIT',latex:'\\lim_{x\\to0}\\frac{\\cos x-1}{x^2}=-\\frac12'},
 logLimit:{name:'LOGARITHMIC LIMIT',latex:'\\lim_{x\\to0}\\frac{\\ln(1+x)}x=1'},
 sinclimit:{name:'SINC LIMIT',latex:'\\lim_{x\\to0}\\frac{\\sin x}{x}=1'},
 fresnel:{name:'FRESNEL INTEGRAL',latex:'\\int_0^\\infty\\cos(t^2)dt=\\sqrt{\\frac{\\pi}{8}}'},
 euler:{name:'EULER IDENTITY',latex:'e^{i\\pi}+1=0'},
 basel:{name:'BASEL PROBLEM',latex:'\\zeta(2)=\\frac{\\pi^2}{6}'},
 gaussian:{name:'GAUSS INTEGRAL',latex:'\\int_{-\\infty}^{\\infty}e^{-t^2}dt=\\sqrt{\\pi}'},
 dirichlet:{name:'DIRICHLET INTEGRAL',latex:'\\int_0^\\infty\\frac{\\sin t}{t}dt=\\frac{\\pi}{2}'},
 leibniz:{name:'LEIBNIZ FORMULA',latex:'\\beta(1)=\\frac{\\pi}{4}'},
 gammahalf:{name:'GAMMA HALF',latex:'\\Gamma(\\frac12)=\\sqrt{\\pi}'},
 betahalf:{name:'BETA IDENTITY',latex:'B(\\frac12,\\frac12)=\\pi'},
 alternating:{name:'ALTERNATING HARMONIC',latex:'\\eta(1)=\\ln 2'},
 trivialzero:{name:'TRIVIAL ZERO',latex:'\\zeta(-2)=0'},
 cauchy:{name:'CAUCHY INTEGRAL',latex:'\\oint_{|z|=2}\\frac{dz}{z+i}=2\\pi i'}
});
// Real samples for illustration only. Unsupported domains return NaN.
function gamma(z){
 if(z<=0)return NaN;
 const p=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.5073432786869,-.13857109526572,9.98436957801957e-6,1.50563273514931e-7];
 if(z<.5)return Math.PI/(Math.sin(Math.PI*z)*gamma(1-z));
 z--;let a=.9999999999998099;for(let j=0;j<p.length;j++)a+=p[j]/(z+j+1);
 const t=z+7.5;return Math.sqrt(2*Math.PI)*t**(z+.5)*Math.exp(-t)*a;
}
function alternating(s,odd=false){
 if(s<=0)return NaN;
 const a=Array.from({length:32},(_,j)=>(odd?2*j+1:j+1)**(-s));
 let sum=0;for(let k=0;k<32;k++){sum+=a[0]/2**(k+1);for(let j=0;j<31-k;j++)a[j]-=a[j+1];}return sum;
}
export function specialGraph(name,x){
 const exact=exactSpecial(name,x);if(exact!==undefined)return exact;
 if(name==='Gamma')return gamma(x);
 if(name==='BetaHalf')return gamma(x)*Math.sqrt(Math.PI)/gamma(x+.5);
 if(name==='Eta')return alternating(x);
 if(name==='DirichletBeta')return alternating(x,true);
 if(name==='Zeta')return x>0&&Math.abs(x-1)>1e-8?alternating(x)/(1-2**(1-x)):NaN;
 if(name==='PolyLog2'||name==='PolyLog3'){
  if(Math.abs(x)>1)return NaN;
  let sum=0,p=x;for(let k=1;k<=100;k++){sum+=p/k**(name==='PolyLog2'?2:3);p*=x;}return sum;
 }
 return NaN;
}
