import test from 'node:test';
import assert from 'node:assert/strict';
import {x,constant as n,fn,pow,add,mul,div,compose,complex,simplify,realRepresentative,reduceBasis,derivative,fromCard} from '../game-math.js';
import {newGame,initialBoards,openingPool,normalizeGame,preview,legalMoves,chooseComMove} from '../engine.js';
import {makeDeck,FUNCTION_CARDS,COMPLEX_FUNCTION_CARDS,LIMIT_CARDS} from '../cards.js';
import {evaluateGraph,graphMotif} from '../seal-graph.js';
import {cardLatex,toLatex} from '../latex.js';
const X=x(),I=complex(n(0),n(1)),ix=complex(n(0),X),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,JSON.stringify({a,b}));
const at=(e,t)=>e.t==='complex'?[evaluateGraph(e.re,t),evaluateGraph(e.im,t)]:[evaluateGraph(e,t),0];
function check(e,t,r,i){const a=at(e,t);near(a[0],r);near(a[1],i)}
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const inv=s=>[...s.deck,...s.hands.flat(),...(s.pending?.spent||[])].sort();
test('principal complex constants and powers',()=>{
 check(fn('sqrt',I),0,Math.SQRT1_2,Math.SQRT1_2);
 check(pow(I,-.5),0,Math.SQRT1_2,-Math.SQRT1_2);
 check(pow(n(-4),.5),0,0,2);
 check(pow(I,1.5),0,-Math.SQRT1_2,Math.SQRT1_2);
 assert.equal(toLatex(complex(n(1),n(-1))),'1 - i');
});
test('ix substitution supports both signs and preserves the principal branch',()=>{
 const q=compose(fn('sqrt',X),ix),r=compose(pow(X,-.5),ix),l=compose(fn('log',X),ix);
 for(const t of [-2,2]){
  const a=Math.sqrt(Math.abs(t)/2);check(q,t,a,Math.sign(t)*a);
  check(r,t,.5,-Math.sign(t)*.5);check(l,t,Math.log(2),Math.sign(t)*Math.PI/2);
  check(pow(q,2),t,0,t);
 }
 check(q,0,0,0);
 assert.equal(graphMotif(q).mode,'complex');
 assert.throws(()=>compose(q,ix),/非正則/);
});
test('general complex root/log and fractional powers when branch is supported',()=>{
 const e=complex(X,n(1)),q=fn('sqrt',e),l=fn('log',e),p=pow(e,1.5);
 for(const t of [-2,0,2]){
  const a=Math.hypot(t,1),arg=Math.atan2(1,t);
  check(q,t,Math.sqrt((a+t)/2),Math.sqrt((a-t)/2));
  check(l,t,Math.log(a),arg);check(p,t,a**1.5*Math.cos(1.5*arg),a**1.5*Math.sin(1.5*arg));
  check(fn('exp',l),t,t,1);check(pow(q,2),t,t,1);
 }
});
test('scale and square-root cards apply principal complex formulas in the actual game',()=>{
 const s=newGame();s.boards[1]=[fn('sqrt',X),fn('sin',X)];s.hands[0][0]='SCALE';
 const p=preview(s,{cardIndex:0,owner:1,target:0,a:'i'});assert.ok(p.ok,p.reason);check(p.effect.result[0],-2,1,-1);assert.equal(p.state.boards[1][0].t,'complex');
 const q=newGame();q.boards[1]=[ix,fn('sin',X)];q.hands[0][0]='SQRT';
 const r=preview(q,{cardIndex:0,owner:1,target:0});assert.ok(r.ok,r.reason);check(r.effect.result[0],2,1,1);
});
test('complex functions have concrete cards, labels and independent directions',()=>{
 for(const id of COMPLEX_FUNCTION_CARDS){
  const e=fromCard(id);assert.equal(realRepresentative(e).t,'complex');assert.notEqual(cardLatex(id),'\\text{?}');
  assert.ok(graphMotif(e).curves.length);
 }
 for(const extended of [true,false]){
  const deck=makeDeck(extended),func=deck.filter(id=>FUNCTION_CARDS.includes(id)),c=func.filter(id=>COMPLEX_FUNCTION_CARDS.includes(id));
  assert.equal(deck.length,extended?129:109);assert.equal(deck.filter(id=>LIMIT_CARDS.includes(id)).length,10);
  assert.ok(Math.abs(c.length-(func.length-c.length))<=1);
 }
});
test('every opening has exactly three genuinely complex directions and remains full rank',()=>{
 const used=new Set();
 for(let k=1;k<=200;k++){
  const b=initialBoards(rng(k));assert.equal(b.flat().filter(e=>e.t==='complex').length,3);
  for(const a of b){
   assert.ok([1,2].includes(a.filter(e=>e.t==='complex').length));
   assert.equal(reduceBasis([n(1),...a]).kept.length,4);
   for(const e of a)used.add(JSON.stringify(e));
  }
  assert.equal(new Set(b.flat().map(e=>JSON.stringify(e))).size,6);
 }
 assert.equal(used.size,openingPool().length);
});
test('legacy deck migration replaces surplus real cards and preserves boards',()=>{
 const oldCounts={X:2,X2:1,EXP:2,SIN:2,COS:2,NEGEXP:2,TAN:1,LN_X:1,RECIP_X:2,ROOT_X:1,X3:1,ABS_X:1};
 for(const extended of [true,false]){
  const s=newGame({extended,random:rng(42)});delete s.rules50;
  const deck=makeDeck(extended).filter(id=>!COMPLEX_FUNCTION_CARDS.includes(id));
  for(const [id,count] of Object.entries(oldCounts))if(extended||!['X3','ABS_X'].includes(id))deck.push(...Array(count).fill(id));
  s.hands=[deck.splice(0,8),deck.splice(0,8)];s.deck=deck;
  const b=normalizeGame(s);assert.deepEqual(b.boards,s.boards);assert.deepEqual(inv(b),makeDeck(extended).sort());assert.deepEqual(normalizeGame(b),b);
  assert.equal(b.hands[0].length,8);assert.equal(b.hands[1].length,8);
 }
});
test('new complex function cards can be used by normal play and COM',()=>{
 const s=newGame({difficulty:'hard',random:rng(12)});s.boards[0]=[X];s.hands[0][0]='C_EULER';
 const p=preview(s,{cardIndex:0,owner:0});assert.ok(p.ok,p.reason);assert.equal(p.state.boards[0][1].t,'complex');
 assert.ok(legalMoves(s).some(m=>m.cardIndex===0&&m.owner===0));assert.ok(preview(s,chooseComMove(s,{timeMs:500})).ok);
});
