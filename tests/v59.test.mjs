import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,legalMoves,chooseComMove,normalizeGame,AWAKENING_EFFECTS,ACHIEVEMENTS} from '../engine.js';
import {x,fromCard,infiniteDerivative,constant as n} from '../game-math.js';
import {CARDS,CARD_MAP,makeDeck} from '../cards.js';
import {AWAKENING_ROUTES,routeEqual} from '../awakening-routes.js';
import {cardLatex} from '../latex.js';
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const inv=s=>[...s.deck,...s.hands.flat(),...(s.pending?.spent||[])].sort();
const setup=()=>{const s=newGame({random:rng(1)});s.boards[0]=[x(),fromCard('SIN')];s.boards[1]=[x(),fromCard('X2'),fromCard('C_EULER')];s.awakened[0]=['basel'];s.achievements[0]=['basel'];return s;};
test('fixed operator cards, exact routes and migration',()=>{
 assert.equal(makeDeck().length,137);assert.equal(makeDeck(false).length,127);
 for(const [base,count] of [['LIMIT',7],['INTEGRAL',17],['SIGMA',6]]){assert.equal(CARD_MAP[base].count,0);assert.equal(CARDS.filter(c=>c.base===base).length,count);}
 assert.ok(makeDeck().every(id=>cardLatex(id)!=='\\text{?}'));
 const goals=new Set();
 for(const r of AWAKENING_ROUTES){
  let s=newGame({random:rng(7)});s.boards[0]=[r.steps[0].from,fromCard('C_EULER'),fromCard('C_NEG_EULER')];
  if(r.goal==='euler')s.boards[0]=[r.steps[0].from,fromCard('SIN'),fromCard('X2')];
  const required=r.steps.flatMap(step=>[step.id,...(step.material?[step.material]:[])]);
  assert.ok(required.every(id=>CARD_MAP[id].count>0));
  s.hands[0]=[...required,...Array(8-required.length).fill('ONE')];
  for(let i=0;i<r.steps.length;i++){const step=r.steps[i],last=i===r.steps.length-1,m={cardIndex:s.hands[0].indexOf(step.id),owner:0,target:0,...step.opts,...(!last?{continue:true}:{})};if(step.material)m.partnerIndex=s.hands[0].indexOf(step.material);const p=preview(s,m);assert.ok(p.ok,p.reason);if(last){assert.equal(p.effect.awakening,r.goal);goals.add(r.goal);}else assert.ok(routeEqual(p.effect.result[0],step.to));s=p.state;}
 }
 assert.deepEqual([...goals].sort(),Object.keys(ACHIEVEMENTS).sort());
 const old=newGame({random:rng(9)});delete old.rules59;
 const deck=makeDeck().filter(id=>!CARD_MAP[id].base).concat(Array(6).fill('LIMIT'),Array(11).fill('INTEGRAL'),Array(5).fill('SIGMA'));
 old.hands=[deck.splice(0,8),deck.splice(0,8)];old.deck=deck;
 const migrated=normalizeGame(old);assert.deepEqual(inv(migrated),makeDeck().sort());assert.deepEqual(normalizeGame(migrated),migrated);
});
test('seal is a direct fixed ability and no physical card is consumed',()=>{
 const s=setup(),p=preview(s,{offering:'basel',owner:1});
 assert.ok(p.ok,p.reason);assert.equal(p.effect.erased,2);assert.deepEqual(p.effect.skipped,[2]);assert.deepEqual(p.state.hands,s.hands);assert.deepEqual(inv(p.state),inv(s));assert.deepEqual(p.state.awakened[0],[]);
 assert.equal(preview(s,{offering:'basel',offeringOp:'AW_GAUSS',owner:1}).ok,false);
 assert.deepEqual(infiniteDerivative(fromCard('X2')),n(0));assert.deepEqual(infiniteDerivative(fromCard('EXP')),fromCard('EXP'));assert.throws(()=>infiniteDerivative(fromCard('SIN')));
 assert.ok(legalMoves(s,{limit:48}).some(m=>m.offering==='basel'&&m.cardIndex===-1));
 s.boards[1]=[x(),fromCard('X2')];assert.equal(chooseComMove(s,{now:()=>0,workBudget:20}).offering,'basel');
});
test('all twelve abilities can be legally cast and fixed limit ignores a conflicting parameter',()=>{
 for(const id of Object.keys(AWAKENING_EFFECTS)){const s=setup();s.awakened[0]=[id];s.achievements[0]=[id];s.boards[1]=id==='euler'?[fromCard('C_EULER'),fromCard('C_NEG_EULER')]:['leibniz','fresnel','sinclimit'].includes(id)?[fromCard('SIN'),fromCard('COS')]:id==='cauchy'?[fromCard('C_LINEAR'),fromCard('C_EULER')]:[x(),fromCard('X2')];const p=preview(s,{offering:id,owner:1});assert.ok(p.ok,id+': '+p.reason);assert.deepEqual(p.state.hands,s.hands);}
 const s=setup();s.hands[0][0]='LIMIT_ZERO';const p=preview(s,{cardIndex:0,owner:1,target:0,limitType:'LIM_PLUS'});assert.ok(p.ok,p.reason);assert.equal(p.effect.result[0].v,0);
});
