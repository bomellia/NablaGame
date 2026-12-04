import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,normalizeGame,occupiedSlots,ACHIEVEMENTS,AWAKENING_EFFECTS,MAX_EXPRESSION_SIZE} from '../engine.js';
import {makeDeck,CARD_MAP,FUNCTION_CARDS} from '../cards.js';
import {x,constant as n,fromCard,fn,pow,mul} from '../game-math.js';
import {AWAKENING_ROUTES,routeEqual} from '../awakening-routes.js';
import {cardLatex} from '../latex.js';
import {awakenedArt} from '../awakening-art.js';
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const inv=s=>[...s.deck,...s.hands.flat(),...(s.pending?.spent||[])].sort();
test('24 achievements and all 46 routes are executable',()=>{
 assert.equal(Object.keys(ACHIEVEMENTS).length,24);assert.equal(AWAKENING_ROUTES.length,46);
 const goals=new Set();let edges=0;
 for(const r of AWAKENING_ROUTES){
  let s=newGame({random:rng(7)});s.boards[0]=[r.steps[0].from,fromCard('C_EULER'),fromCard('C_NEG_EULER')];
  if(r.goal==='euler')s.boards[0]=[r.steps[0].from,fromCard('SIN'),fromCard('X2')];
  const required=r.steps.flatMap(step=>[step.id,...(step.material?[step.material]:[])]);
  assert.ok(required.every(id=>CARD_MAP[id].count>0));
  s.hands[0]=[...required,...Array(8-required.length).fill('ONE')];
  for(let i=0;i<r.steps.length;i++){const step=r.steps[i],last=i===r.steps.length-1,m={cardIndex:s.hands[0].indexOf(step.id),owner:0,target:0,...step.opts,...(!last?{continue:true}:{})};if(step.material)m.partnerIndex=s.hands[0].indexOf(step.material);const p=preview(s,m);assert.ok(p.ok,r.goal+': '+p.reason);if(last){assert.equal(p.effect.awakening,r.goal);goals.add(r.goal);}else assert.ok(routeEqual(p.effect.result[0],step.to));s=p.state;edges++;}
 }
 assert.equal(goals.size,24);assert.equal(edges,123);
});
test('fixed abilities have renderable artwork; a field cast cannot trigger BREAK',()=>{
 const X=x(),s=newGame({random:rng(1)});s.boards[0]=[X,fromCard('SIN')];s.awakened[0]=['basel'];s.achievements[0]=['basel'];s.boards[1]=[X,fromCard('X2'),fromCard('C_EULER')];
 const p=preview(s,{owner:1,offering:'basel'});assert.ok(p.ok,p.reason);assert.equal(p.effect.erased,2);assert.equal(p.state.turn,1);assert.equal(p.state.pending,null);assert.deepEqual(p.state.hands,s.hands);assert.equal(occupiedSlots(p.state,0),2);
 for(const [id,e] of Object.entries(AWAKENING_EFFECTS)){assert.notEqual(cardLatex(e.op),'\\text{?}');assert.match(awakenedArt(id),/foreignObject/);}
});
test('balanced initial inventory and migration',()=>{
 assert.equal(makeDeck().length,158);assert.equal(makeDeck(false).length,148);assert.equal(MAX_EXPRESSION_SIZE,20);
 const build=id=>['POWER','AFFINE','CONST_ADD','COMPOSE','DIV','MUL','LOG'].includes(id);
 const goal=id=>CARD_MAP[id]?.base==='SIGMA'||CARD_MAP[id]?.base==='INTEGRAL'&&['all','zeroPlus','laplace','weightedInfinite','weightedUnit','circleTwo','indef'].includes(CARD_MAP[id].fixed.integral)||id==='EVAL'||id==='LIMIT_ZERO';
 for(const extended of [false,true])for(let i=1;i<=100;i++){const s=newGame({extended,random:rng(i)});assert.deepEqual(inv(s),makeDeck(extended).sort());assert.equal(s.boards.flat().filter(e=>e.t==='complex').length,3);for(const h of s.hands){assert.equal(h.length,8);assert.ok(h.filter(build).length>=2);assert.ok(h.filter(goal).length>=2);assert.ok(h.some(id=>FUNCTION_CARDS.includes(id)));}}
 const old=newGame({random:rng(9)});delete old.rules60;old.hands[0][0]='ZERO';const migrated=normalizeGame(old);assert.deepEqual(inv(migrated),makeDeck().sort());assert.deepEqual(normalizeGame(migrated),migrated);
});
