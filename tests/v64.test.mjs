import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,applyMove,formulaLoad,SHORT_THRESHOLD} from '../engine.js';
import {x,fn,add,mul,constant as n,complex,pow,fromCard} from '../game-math.js';
const X=x(),z=add(fn('Zeta',X),n(-1)),e=complex(mul(fn('cos',fn('cos',X)),fn('exp',fn('sin',X))),mul(fn('exp',fn('sin',X)),fn('sin',fn('cos',X))));
const setup=()=>{const s=newGame({random:()=>.37});s.boards[0]=[X,fromCard('SIN'),fromCard('C_LINEAR')];s.boards[1]=[e,z,fromCard('X2')];s.hands[0][0]='NABLA';return s;};
test('readable load and self-field short',()=>{
 assert.equal(SHORT_THRESHOLD,32);assert.equal(formulaLoad(X),1);assert.equal(formulaLoad(pow(X,2)),3);assert.equal(formulaLoad(fn('sin',X)),2);assert.equal(formulaLoad(add(mul(n(2),X),n(1))),5);assert.equal(formulaLoad(pow(X,-1)),3);
 const s=setup();s.boards[0]=[z,e,fromCard('X2')];const p=preview(s,{cardIndex:0,owner:0,target:null});
 assert.ok(p.ok,p.reason);assert.deepEqual(p.effect.shorts.map(z=>[z.index,z.before,z.load]),[[1,19,51]]);
 assert.equal(p.effect.backlash,null);assert.equal(p.state.boards[0].length,2);assert.deepEqual(p.state.boards[1],s.boards[1]);
});
test('opponent short incurs exactly one highest-load own seal and preserves awakenings',()=>{
 const s=setup();s.awakened[0]=['basel'];s.achievements[0]=['basel'];s.awakened[1]=['cauchy'];s.achievements[1]=['cauchy'];const move={cardIndex:0,owner:1,target:null},p=preview(s,move);
 assert.ok(p.ok,p.reason);assert.equal(p.effect.backlash.index,2);assert.deepEqual(p.effect.removedByOwner,[[2],[0]]);assert.deepEqual(p.delta,[-1,-1]);assert.deepEqual(p.state.awakened,s.awakened);assert.deepEqual(applyMove(s,move),p.state);
 s.boards[1]=[e,mul(n(2),e),fromCard('X2')];const q=preview(s,move);assert.ok(q.ok,q.reason);assert.equal(q.effect.shorts.length,2);assert.equal(q.state.boards[0].length,2);assert.deepEqual(q.delta,[-1,-2]);
 s.boards[0]=[X];s.boards[1]=[e];const draw=preview(s,move);assert.ok(draw.ok);assert.equal(draw.state.winner,-1);assert.equal(draw.state.finished,true);
});
test('single-target short, tie break, and ordinary annihilation without backlash',()=>{
 const s=setup();s.hands[0][0]='DIFF';s.boards[0]=[X,n(1)];let p=preview(s,{cardIndex:0,owner:1,target:0});assert.ok(p.ok,p.reason);assert.equal(p.effect.shorts.length,1);assert.equal(p.effect.backlash.index,0);
 s.boards[1]=[n(1),X];p=preview(s,{cardIndex:0,owner:1,target:0});assert.ok(p.ok,p.reason);assert.equal(p.effect.shorts.length,0);assert.equal(p.effect.backlash,null);
});
