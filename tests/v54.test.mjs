import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,legalMoves,normalizeGame,occupiedSlots,awakeningRoutes,chooseComMove} from '../engine.js';
import {x,constant as n,fromCard} from '../game-math.js';
const X=x();
const setup=()=>{const s=newGame({random:()=>.37});s.boards[0]=[X,fromCard('GAUSS'),fromCard('SIN')];s.boards[1]=[X,fromCard('COS')];s.awakened[0]=['basel'];s.achievements[0]=['basel'];s.hands[0]=['INTEGRAL','EXP','ONE','DIFF','ZERO','NABLA','POWER','SIGMA'];return s;};
test('shared capacity, conversion, offering and rank',()=>{
 const s=setup();assert.equal(occupiedSlots(s,0),4);
 assert.equal(preview(s,{cardIndex:1,owner:0,target:null}).ok,false);
 assert.ok(!legalMoves(s).some(m=>m.owner===0&&m.cardIndex===1&&!m.offering));
 const p=preview(s,{cardIndex:0,owner:0,target:1,integral:'all'});assert.ok(p.ok,p.reason);assert.equal(p.effect.awakening,'gaussian');assert.equal(occupiedSlots(p.state,0),4);assert.equal(p.state.boards[0].length,2);
 const t=p.state;t.turn=0;t.pending=null;t.hands[0][0]='ZERO';
 const q=preview(t,{cardIndex:0,owner:1,target:0,offering:'basel',offeringOp:'AW_IM'});assert.ok(q.ok,q.reason);assert.equal(occupiedSlots(q.state,0),3);
 const v=q.state;v.turn=0;v.pending=null;v.hands[0][0]='EXP';assert.ok(preview(v,{cardIndex:0,owner:0,target:null}).ok);
});
test('third awakened seal shares slot cap; zero ordinary rank still loses',()=>{
 const s=setup();s.boards[0]=[X,fromCard('GAUSS')];s.awakened[0]=['basel','leibniz'];s.achievements[0]=[...s.awakened[0]];
 const p=preview(s,{cardIndex:0,owner:0,target:1,integral:'all'});assert.ok(p.ok,p.reason);assert.equal(p.state.awakened[0].length,3);assert.equal(p.state.boards[0].length,1);assert.equal(occupiedSlots(p.state,0),4);
 const t=p.state;t.turn=1;t.pending=null;t.boards[0]=[n(1)];t.hands[1][0]='NABLA';const q=preview(t,{cardIndex:0,owner:0});assert.ok(q.ok,q.reason);assert.equal(q.state.winner,1);assert.equal(q.state.awakened[0].length,3);
});
test('legacy overflow trims awakened seals, not ordinary rank, and keeps achievements',()=>{
 const s=setup();s.awakened[0]=['basel','leibniz'];s.achievements[0]=[...s.awakened[0]];delete s.rules54;
 const p=normalizeGame(s);assert.equal(p.boards[0].length,3);assert.equal(occupiedSlots(p,0),4);assert.deepEqual(p.awakened[0],['basel']);assert.ok(p.achievements[0].includes('leibniz'));assert.deepEqual(normalizeGame(p),p);
});
test('route search does not suggest adding a function to a full field',()=>{
 const s=setup();assert.ok(!awakeningRoutes(s,0).some(r=>r.sourceCard));const m=chooseComMove(s,{now:()=>0,workBudget:60});assert.ok(preview(s,m).ok);
});
