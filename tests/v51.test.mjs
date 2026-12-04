import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,normalizeGame,legalMoves,chooseComMove} from '../engine.js';
import {makeDeck,CARD_MAP} from '../cards.js';
import {x,constant as n,fn,pow,mul,div,add,complex,fromCard,researchTransform,complexOperation,pathIntegral,derivative,integrate,limit,simplify} from '../game-math.js';
import {toLatex} from '../latex.js';
const X=x(),eq=(a,b)=>assert.deepEqual(simplify(a),simplify(b));
const inv=s=>[...s.deck,...s.hands.flat(),...(s.pending?.spent||[])].sort();
const go=(s,m)=>{const p=preview(s,m);assert.ok(p.ok,p.reason);return p;};
const setup=(card,basis,other=X)=>{const s=newGame({random:()=>.37});s.hands[0][0]=card;s.boards[0]=[basis,other];return s;};
test('research creates special functions, not function cards',()=>{
 eq(researchTransform(pow(X,-2),'dirichlet'),fn('Zeta',add(X,n(2))));
 eq(researchTransform(n(1),'alternating'),fn('Eta',X));
 eq(researchTransform(n(1),'odd'),fn('DirichletBeta',X));
 eq(researchTransform(fromCard('NEGEXP'),'mellin'),fn('Gamma',X));
 eq(researchTransform(pow(add(n(1),mul(n(-1),X)),-.5),'beta'),fn('BetaHalf',X));
 eq(integrate(div(mul(n(-1),fn('log',add(n(1),mul(n(-1),X)))),X)),fn('PolyLog2',X));
 eq(integrate(derivative(fn('Zeta',X))),fn('Zeta',X));
 assert.match(toLatex(fn('Gamma',X)),/\\Gamma/);
 assert.equal(makeDeck().length,135);assert.equal(makeDeck(false).length,109);
 assert.ok(!Object.keys(CARD_MAP).some(id=>['ZETA','GAMMA','BETA'].includes(id)));
});
test('all registered achievements require a matching self operation',()=>{
 const rows=[
 ['gaussian','INT_ALL',fromCard('GAUSS'),{interval:'all'}],
 ['dirichlet','INT_HALF',div(fn('sin',X),X),{interval:'zeroPlus'}],
 ['basel','LIM_ZERO',fn('Zeta',add(X,n(2))),{side:'two'}],
 ['leibniz','RESEARCH',fn('DirichletBeta',X),{research:'valueOne'}],
 ['gammahalf','RESEARCH',fn('Gamma',X),{research:'valueHalf'}],
 ['betahalf','RESEARCH',fn('BetaHalf',X),{research:'valueHalf'}],
 ['alternating','RESEARCH',fn('Eta',X),{research:'valueOne'}],
 ['trivialzero','RESEARCH',fn('Zeta',X),{research:'valueMinusTwo'}],
 ['cauchy','PATH_INT',fromCard('C_RECIP'),{path:'circleTwo'}]
 ];
 for(const [id,card,basis,options] of rows){
  const s=setup(card,basis),before=JSON.stringify(s),move={cardIndex:0,owner:0,target:0,...options};
  const p=go(s,move);assert.equal(p.effect.awakening,id);assert.deepEqual(p.state.awakened[0],[id]);assert.equal(p.state.boards[0].length,1);assert.deepEqual(inv(s),inv(p.state));assert.equal(JSON.stringify(s),before);
  const t=setup(card,basis);t.boards[1]=[basis,X];const q=preview(t,{...move,owner:1});if(card==='RESEARCH')assert.equal(q.ok,false);else{assert.ok(q.ok,q.reason);assert.equal(q.effect.awakening,undefined);}
 }
});
test('awakened seals are invulnerable, excluded from survival, and cannot be farmed',()=>{
 const s=setup('INT_ALL',fromCard('GAUSS'));const p=go(s,{cardIndex:0,owner:0,target:0,interval:'all'}).state;
 p.hands[1][0]='NABLA';p.boards[0]=[n(1)];const q=go(p,{cardIndex:0,owner:0});assert.equal(q.state.winner,1);assert.deepEqual(q.state.awakened[0],['gaussian']);
 const t=setup('INT_ALL',fromCard('GAUSS'));t.awakened[0]=['basel'];t.achievements[0]=['basel','gaussian'];const r=go(t,{cardIndex:0,owner:0,target:0,interval:'all'});assert.equal(r.effect.awakening,undefined);assert.equal(r.state.boards[0].length,2);
 const u=setup('INT_ALL',fromCard('GAUSS'));u.boards[0]=[fromCard('GAUSS')];const z=go(u,{cardIndex:0,owner:0,target:0,interval:'all'});assert.equal(z.state.winner,1);assert.deepEqual(z.state.awakened[0],['gaussian']);
});
test('offerings consume one physical card and one owned seal only after successful execution',()=>{
 const s=setup('ZERO',X,fn('sin',X));s.awakened[0]=['basel'];s.achievements[0]=['basel'];s.boards[1]=[X,fn('cos',X)];
 const before=JSON.stringify(s),move={cardIndex:0,owner:1,target:0,offering:'basel',offeringOp:'AW_IM'};
 assert.equal(preview(s,{...move,offering:'gaussian'}).ok,false);assert.equal(preview(s,{...move,offeringOp:'DIFF'}).ok,false);
 const p=go(s,move);assert.equal(JSON.stringify(s),before);assert.deepEqual(p.state.awakened[0],[]);assert.equal(p.delta[1],-1);assert.equal(p.state.pending.phase,'bonus');assert.deepEqual(inv(s),inv(p.state));assert.equal(p.state.pending.spent[0],'ZERO');
 const a=go(s,{...move,offeringOp:'AW_INTEGRATE',n:3});assert.ok(Math.abs(a.effect.result[0].v[0].v-1/24)<1e-10);eq(a.effect.result[0].v[1],pow(X,4));
 const b=go(s,{...move,offeringOp:'LIM_PLUS'});assert.equal(b.delta[1],-1);
 const t=setup('ZERO',X,fn('sin',X));t.awakened[0]=['basel'];t.boards[1]=[fn('sin',X)];assert.equal(preview(t,{...move,offeringOp:'LIM_PLUS'}).ok,false);assert.deepEqual(t.awakened[0],['basel']);
 assert.ok(legalMoves(s).some(m=>m.offering==='basel'&&m.offeringOp==='AW_IM'));assert.ok(preview(s,chooseComMove(s,{timeMs:500})).ok);
});
test('certified paths and complex annihilator',()=>{
 eq(complexOperation(fromCard('C_EULER'),'diffMinusI'),n(0));
 eq(pathIntegral(X,'lineImag'),mul(n(-.5),pow(X,2)));
 eq(pathIntegral(X,'lineDiag'),complex(n(0),pow(X,2)));
 eq(pathIntegral(fromCard('C_RECIP'),'circleHalf'),n(0));
 eq(pathIntegral(fromCard('C_RECIP'),'circleTwo'),complex(n(0),n(2*Math.PI)));
 assert.throws(()=>pathIntegral(fromCard('C_RECIP'),'circleOne'),/pole/);
 assert.throws(()=>pathIntegral(X,'circleTwo'),/simple pole/);
 assert.throws(()=>pathIntegral(fromCard('RECIP_X'),'lineImag'),/entire/);
});
test('migration preserves boards and replenishes research cards exactly once',()=>{
 const s=newGame({random:()=>.37});delete s.rules51;delete s.awakened;delete s.achievements;
 const deck=makeDeck().filter(id=>!['RESEARCH','COMPLEX_OP','PATH_INT'].includes(id));s.hands=[deck.splice(0,8),deck.splice(0,8)];s.deck=deck;
 const a=normalizeGame(s);assert.deepEqual(a.boards,s.boards);assert.deepEqual(a.awakened,[[],[]]);assert.deepEqual(inv(a),makeDeck().sort());assert.deepEqual(normalizeGame(a),a);
});
