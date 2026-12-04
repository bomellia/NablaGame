import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,normalizeGame,preview,awakeningRoutes,chooseComMove,ACHIEVEMENTS,MAX_EXPRESSION_SIZE} from '../engine.js';
import {makeDeck,CARD_MAP} from '../cards.js';
import {AWAKENING_ROUTES,routeEqual,routePotential} from '../awakening-routes.js';
import {x,constant as n,fromCard,pow,fn,add,mul,div,expressionSize,sigmaTransform} from '../game-math.js';
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const inv=s=>[...s.deck,...s.hands.flat(),...(s.pending?.spent||[])].sort();
test('all registered generic routes finish through the actual engine',()=>{
 const goals=new Set();
 for(const r of AWAKENING_ROUTES){
  let s=newGame({random:rng(7)});s.boards[0]=[r.steps[0].from,fromCard('C_EULER'),fromCard('C_NEG_EULER')];
  if(r.goal==='euler')s.boards[0]=[r.steps[0].from,fromCard('SIN'),fromCard('X2')];
  const required=r.steps.flatMap(step=>[step.id,...(step.material?[step.material]:[])]);
  s.hands[0]=[...required,...Array(8-required.length).fill('ONE')];
  for(let i=0;i<r.steps.length;i++){
   const step=r.steps[i],last=i===r.steps.length-1,move={cardIndex:s.hands[0].indexOf(step.id),owner:0,target:0,...step.opts,...(!last?{continue:true}:{})};
   if(step.material)move.partnerIndex=s.hands[0].indexOf(step.material);
   const p=preview(s,move);assert.ok(p.ok,r.goal+' step '+i+': '+p.reason);
   if(last){assert.equal(p.effect.awakening,r.goal);goals.add(r.goal);}
   else assert.ok(routeEqual(p.effect.result[0],step.to),r.goal+' step '+i);
   assert.deepEqual(inv(p.state),inv(s));s=p.state;
  }
 }
 assert.deepEqual([...goals].sort(),Object.keys(ACHIEVEMENTS).sort());
});
test('odd alternating series is made by composing the generic affine operator',()=>{
 const X=x(),f=pow(add(mul(n(2),X),n(-1)),-1);
 assert.ok(routeEqual(sigmaTransform(f,'powerAlternating'),fn('DirichletBeta',X)));
 assert.ok(Math.abs(sigmaTransform(f,'alternating').v-Math.PI/4)<1e-9);
 assert.throws(()=>sigmaTransform(X,'sum'));
 assert.throws(()=>sigmaTransform(pow(X,-1),'sum'));
 assert.equal(CARD_MAP.RESEARCH.count,0);
});
test('route UI and COM use the same legal first move',()=>{
 const s=newGame({random:rng(9)});s.boards[0]=[pow(x(),-1),fromCard('C_EULER'),fromCard('C_NEG_EULER')];s.hands[0]=['AFFINE','SIGMA','DIFF','DIFF','ONE','ONE','X','COS'];
 const r=awakeningRoutes(s,0).find(r=>r.goal==='leibniz'&&r.legal&&r.missing.length===0&&r.remaining===2);
 assert.ok(r);assert.ok(r.chain);assert.ok(preview(s,r.chain).ok);
 const m=chooseComMove(s,{now:()=>0,workBudget:80});assert.ok(preview(s,m).ok);
 assert.ok(routePotential(s.boards[0])>0);
 s.hands[0]=['AFFINE','DIFF','DIFF','DIFF','ONE','ONE','X','COS'];
 assert.ok(awakeningRoutes(s,0).some(r=>r.goal==='leibniz'&&r.missing.includes('SIGMA')));
});
test('random openings, generic deck and legacy migration preserve inventory',()=>{
 for(let k=1;k<=200;k++){const s=newGame({random:rng(k)});assert.equal(s.boards.flat().filter(e=>e.t==='complex').length,3);assert.deepEqual(inv(s),makeDeck().sort());assert.ok(s.boards.flat().every(e=>expressionSize(e)<=MAX_EXPRESSION_SIZE));}
 const s=newGame({random:rng(9)});delete s.rules53;s.hands[0][0]='RESEARCH';
 const q=normalizeGame(s);assert.deepEqual(inv(q),makeDeck().sort());assert.deepEqual(q.boards,s.boards);assert.deepEqual(normalizeGame(q),q);
 assert.equal(makeDeck().length,128);assert.equal(makeDeck(false).length,118);
});
