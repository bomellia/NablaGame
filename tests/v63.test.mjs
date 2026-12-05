import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview} from '../engine.js';
import {x,fn,add,mul,constant as n,complex,pow,fromCard} from '../game-math.js';
import {feedbackEnglish} from '../operation-feedback.js';
const X=x(),z=add(fn('Zeta',X),n(-1)),e=complex(mul(fn('cos',fn('cos',X)),fn('exp',fn('sin',X))),mul(fn('exp',fn('sin',X)),fn('sin',fn('cos',X))));
test('global derivative reports every failed basis, not only the first',()=>{
 const s=newGame({random:()=>.37});s.boards[0]=[z,e,e];s.hands[0][0]='NABLA';const before=JSON.stringify(s),r=preview(s,{cardIndex:0,owner:0,target:null});
 assert.equal(r.ok,false);assert.deepEqual(r.failures.map(f=>f.index),[1,2]);assert.deepEqual(r.failures[0].complexity,{before:15,after:40,max:20});assert.deepEqual(r.failures[0].expr,e);assert.equal(JSON.stringify(s),before);
 s.boards[0]=[z,fromCard('X2')];assert.ok(preview(s,{cardIndex:0,owner:0,target:null}).ok);
});
test('single derivative and awakened field retain detailed reasons',()=>{
 const s=newGame({random:()=>.37});s.boards[0]=[z,e];s.hands[0][0]='DIFF';const r=preview(s,{cardIndex:0,owner:0,target:1});assert.equal(r.ok,false);assert.equal(r.complexity.after,40);
 s.awakened[0]=['basel'];s.achievements[0]=['basel'];s.boards[1]=[X,fromCard('SIN')];const p=preview(s,{offering:'basel',owner:1});assert.ok(p.ok,p.reason);assert.deepEqual(p.effect.skipped,[1]);assert.equal(p.effect.failures[0].index,1);
 assert.equal(feedbackEnglish('全体微分：2個の基底で演算不可'),'2 basis operation(s) failed.');
});
