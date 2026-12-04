import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,chooseComMove,preview,normalizeGame,openingPool,MAX_EXPRESSION_SIZE} from '../engine.js';
import {makeDeck,CARD_MAP} from '../cards.js';
import {expressionSize,x,constant as n,pow,fn,fromCard} from '../game-math.js';
const X=x(),rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
test('simple openings and equal research opportunities preserve inventory',()=>{
 for(let k=0;k<200;k++){const s=newGame({random:rng(k)});
  assert.ok(s.hands.every(h=>h.includes('RESEARCH')&&h.filter(id=>['RESEARCH','INT_ALL','INT_HALF','PATH_INT'].includes(id)).length>=2));
  assert.deepEqual([...s.deck,...s.hands.flat()].sort(),makeDeck().sort());
  assert.equal(s.boards.flat().filter(e=>e.t==='complex').length,3);
 }
 assert.ok(openingPool().every(({expr})=>expressionSize(expr)<=MAX_EXPRESSION_SIZE));
 assert.equal(CARD_MAP.RESEARCH.count,8);
});
test('certified series awakenings use only a real matching kernel',()=>{
 for(const [id,power,research] of [['basel',-2,'dirichletSum'],['alternating',-1,'alternatingSum'],['leibniz',-1,'oddSum']]){
  const s=newGame({random:rng(4)});s.boards[0]=[pow(X,power),X,fn('sin',X)];s.hands[0][0]='RESEARCH';
  const move={cardIndex:0,owner:0,target:0,research},p=preview(s,move);
  assert.ok(p.ok,p.reason);assert.equal(p.effect.awakening,id);
  assert.equal(preview(s,{...move,target:1}).ok,false);
  assert.equal(preview(s,{...move,owner:1}).ok,false);
 }
});
test('COM can prepare and complete research in a legal chain',()=>{
 const s=newGame({random:rng(8)});s.boards[0]=[fromCard('NEGEXP'),fn('cos',X),fn('sin',X)];
 s.hands[0]=['RESEARCH','RESEARCH','DIFF','ONE','X','COS','NABLA','DIV'];
 const m=chooseComMove(s,{now:()=>0,workBudget:60}),p=preview(s,m);
 assert.ok(p.ok,p.reason);assert.equal(m.owner,0);assert.equal(m.research,'mellin');assert.equal(m.continue,true);
 const next=chooseComMove(p.state,{now:()=>0,workBudget:60}),q=preview(p.state,next);
 assert.ok(q.ok,q.reason);assert.equal(q.effect.awakening,'gammahalf');
});
test('migration preserves inventory and ordinary boards',()=>{
 const s=newGame({random:rng(7)});delete s.rules52;
 const q=normalizeGame(s);assert.deepEqual(q.boards,s.boards);
 assert.deepEqual([...q.deck,...q.hands.flat()].sort(),makeDeck().sort());assert.deepEqual(normalizeGame(q),q);
});
