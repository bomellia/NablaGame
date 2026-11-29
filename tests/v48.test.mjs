import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,preview,swapMove} from '../engine.js';
import {x,constant as n,fn,pow} from '../game-math.js';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
const guide=html.match(/<dialog id="help-dialog"[\s\S]*?<\/dialog>/)[0];
test('beginner guide contains eight navigable sections and inline vector diagrams',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 assert.equal((guide.match(/<section class="g-section"/g)||[]).length,8);
 assert.ok([...guide.matchAll(/href="#([^"]+)"/g)].every(m=>ids.includes(m[1])));
 assert.match(guide,/<svg\b/);assert.doesNotMatch(guide,/<img\b|<canvas\b/);
 assert.match(guide,/id="close-help"/);assert.match(css,/#help-dialog \.beginner-guide/);
});
const X=x();
function setup(hand,board){const s=newGame({random:()=>.37});s.hands[0]=hand;s.boards[1]=board;return s}
test('guide examples: constant elimination, division, chain and composition',()=>{
 let s=setup(['DIFF','DIFF','DIFF','LOG','ONE','SIN','COS','EXP'],[pow(X,2),n(3)]);
 let p=preview(s,{cardIndex:0,owner:1,target:1});assert.ok(p.ok,p.reason);assert.equal(p.delta[1],-1);assert.equal(p.state.pending.phase,'bonus');
 s=setup(['DIV','DIFF','X','ONE','SIN','COS','EXP','LOG'],[pow(X,2),X,fn('sin',X)]);
 p=preview(s,{cardIndex:0,owner:1,target:0,otherTarget:1});assert.ok(p.ok,p.reason);assert.equal(p.delta[1],-1);assert.deepEqual(p.effect.removed,[0]);
 s=setup(['DIFF','DIFF','DIFF','LOG','ONE','SIN','COS','EXP'],[pow(X,2),fn('sin',X)]);
 for(let i=0;i<3;i++){p=preview(s,{cardIndex:0,owner:1,target:0,...(i<2?{continue:true}:{})});assert.ok(p.ok,p.reason);s=p.state;}
 assert.equal(s.boards[1].length,1);assert.equal(s.pending.phase,'bonus');
 s=setup(['COMPOSE','SIN','DIFF','X','ONE','COS','EXP','LOG'],[pow(X,2),fn('exp',X)]);
 p=preview(s,{cardIndex:0,owner:1,target:0,partnerIndex:1,direction:'basisOverCard'});assert.ok(p.ok,p.reason);assert.deepEqual(p.effect.result[0],pow(fn('sin',X),2));
});
test('guide examples: limit elimination and required swap',()=>{
 const s=setup(['LIM_PLUS','DIFF','LIMINF','X','ONE','COS','EXP','LOG'],[pow(X,-1),fn('exp',X)]);
 const p=preview(s,{cardIndex:0,owner:1,target:0});assert.ok(p.ok,p.reason);assert.equal(p.delta[1],-1);assert.deepEqual(swapMove(s,[1]).cardIndices,[0,1,2]);
});
