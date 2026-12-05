import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,legalMoves,normalizeGame} from '../engine.js';
import {x,constant as n,fn,pow,add,mul,div,complex,fromCard,sigmaTransform,parameterIntegral,intervalIntegral,pathIntegral,unitCoefficient,evaluateAt} from '../game-math.js';
import {makeDeck} from '../cards.js';
import {AWAKENING_ROUTES,routeEqual} from '../awakening-routes.js';
const X=x(),p=pow,f=fn,a=add,m=mul,d=div,eq=(u,v)=>assert.ok(routeEqual(u,v)),near=(u,v)=>assert.ok(u.t==='n'&&Math.abs(u.v-v)<1e-8);
test('own field derivative, negative imaginary substitution and whole-expression coefficient normalization',()=>{
 const s=newGame({random:()=>.37});s.boards[0]=[p(X,2),f('sin',X),f('exp',X)];s.hands[0][0]='NABLA';
 const q=preview(s,{cardIndex:0,owner:0,target:null});assert.ok(q.ok,q.reason);eq(q.effect.result[0],m(n(2),X));eq(q.effect.result[1],f('cos',X));assert.ok(legalMoves(s).some(v=>v.cardIndex===0&&v.owner===0));
 s.hands[0][0]='AFFINE';const r=preview(s,{cardIndex:0,owner:0,target:2,a:'-i',b:0});assert.ok(r.ok,r.reason);eq(r.effect.result[0],fromCard('C_NEG_EULER'));
 s.boards[0][0]=m(n(3),p(X,2));s.hands[0][0]='CONST_MUL';const z=preview(s,{cardIndex:0,owner:0,target:0,a:'unit'});assert.ok(z.ok,z.reason);eq(z.effect.result[0],p(X,2));eq(unitCoefficient(complex(m(n(3),X),n(6))),complex(X,n(2)));
});
test('certified series identities and divergent series rejection',()=>{
 near(sigmaTransform(fromCard('NEGEXP'),'sum'),1/Math.expm1(1));
 near(sigmaTransform(fromCard('NEGEXP'),'alternating'),1/(Math.E+1));
 near(sigmaTransform(m(X,fromCard('NEGEXP')),'sum'),Math.E/(Math.E-1)**2);
 near(sigmaTransform(d(n(1),m(X,a(X,n(1)))),'sum'),1);
 near(sigmaTransform(fromCard('CAUCHY'),'sum'),(Math.PI/Math.tanh(Math.PI)-1)/2);
 near(sigmaTransform(p(a(X,n(1)),-2),'sum'),Math.PI**2/6-1);
 near(sigmaTransform(a(p(X,-2),p(X,-4)),'sum'),Math.PI**2/6+Math.PI**4/90);
 const q=sigmaTransform(complex(p(X,-2),p(X,-4)),'sum');near(q.re,Math.PI**2/6);near(q.im,Math.PI**4/90);
 near(sigmaTransform(p(X,-6),'sum'),Math.PI**6/945);
 near(sigmaTransform(p(a(m(n(2),X),n(-1)),-3),'alternating'),Math.PI**3/32);
 near(evaluateAt(sigmaTransform(fromCard('NEGEXP'),'powerSum'),2),1/Math.expm1(2));
 assert.throws(()=>sigmaTransform(p(X,-1),'sum'));assert.throws(()=>sigmaTransform(fromCard('EXP'),'sum'));
});
test('integrals with finite endpoint proofs, scaled Mellin and beta kernels',()=>{
 near(intervalIntegral(X,'unit'),.5);near(intervalIntegral(f('sin',X),'unit'),1-Math.cos(1));near(intervalIntegral(f('log',X),'unit'),-1);
 near(intervalIntegral(p(a(n(1),m(n(-1),X)),-.5),'unit'),2);near(intervalIntegral(fromCard('CAUCHY'),'unit'),Math.PI/4);
 near(intervalIntegral(p(a(n(1),p(X,2)),-2),'all'),Math.PI/2);
 eq(pathIntegral(f('sqrt',X),'lineReal'),m(n(2/3),p(X,1.5)));
 near(evaluateAt(parameterIntegral(f('exp',m(n(-2),X)),'weightedInfinite'),2),.25);
 near(evaluateAt(parameterIntegral(fromCard('GAUSS'),'weightedInfinite'),2),.5);
 near(evaluateAt(parameterIntegral(m(p(X,2),p(a(n(1),m(n(-1),X)),-.5)),'weightedUnit'),1),16/15);
 assert.throws(()=>intervalIntegral(p(a(X,n(-.5)),-1),'unit'));assert.throws(()=>intervalIntegral(p(a(n(1),m(n(-1),X)),-1),'unit'));
 assert.throws(()=>pathIntegral(p(X,-1),'lineReal'));
});
test('all registered routes still complete and deck migration preserves inventory',()=>{
 assert.equal(AWAKENING_ROUTES.length,48);
 for(const r of AWAKENING_ROUTES){
  let s=newGame({random:()=>.37});s.boards[0]=[r.steps[0].from,fromCard('C_EULER'),fromCard('C_NEG_EULER')];if(r.goal==='euler')s.boards[0]=[r.steps[0].from,fromCard('SIN'),fromCard('X2')];
  const required=r.steps.flatMap(st=>[st.id,...(st.material?[st.material]:[])]);s.hands[0]=[...required,...Array(8-required.length).fill('ONE')];
  for(let i=0;i<r.steps.length;i++){const st=r.steps[i],last=i===r.steps.length-1,move={cardIndex:s.hands[0].indexOf(st.id),owner:0,target:0,...st.opts,...(!last?{continue:true}:{})};if(st.material)move.partnerIndex=s.hands[0].indexOf(st.material);const z=preview(s,move);assert.ok(z.ok,r.goal+': '+z.reason);if(last)assert.equal(z.effect.awakening,r.goal);else eq(z.effect.result[0],st.to);s=z.state;}
 }
 assert.equal(makeDeck().length,160);assert.equal(makeDeck(false).length,150);
 const old=newGame({random:()=>.37});delete old.rules61;old.deck=old.deck.filter(id=>id!=='INTEGRAL_UNIT');const migrated=normalizeGame(old);assert.deepEqual([...migrated.hands.flat(),...migrated.deck].sort(),makeDeck().sort());assert.deepEqual(normalizeGame(migrated),migrated);
});
