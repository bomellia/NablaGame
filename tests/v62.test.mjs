import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,legalMoves,normalizeGame,chooseComMove} from '../engine.js';
import {x,constant as n,mul,pow,fromCard,complex} from '../game-math.js';
import {CARD_MAP,makeDeck,cardModeOptions} from '../cards.js';
import {routeEqual,AWAKENING_ROUTES} from '../awakening-routes.js';
const setup=()=>{const s=newGame({random:()=>.37});s.boards[0]=[mul(n(3),pow(x(),2)),fromCard('SIN'),fromCard('EXP')];return s;};
test('free normalization preserves resources and rank, and is restricted to own field',()=>{
 const s=setup(),p=preview(s,{normalize:true,owner:0,target:0});assert.ok(p.ok,p.reason);
 assert.ok(routeEqual(p.state.boards[0][0],pow(x(),2)));assert.equal(p.effect.erased,0);
 for(const k of ['hands','deck','turn','turns','pending','awakened','achievements','rng'])assert.deepEqual(p.state[k],s[k]);
 assert.deepEqual(p.delta,[0,0]);assert.equal(preview(s,{normalize:true,owner:1,target:0}).ok,false);
 assert.equal(preview(p.state,{normalize:true,owner:0,target:0}).ok,false);
 s.pending={phase:'chain',owner:0,target:0,spent:['DIFF'],chainCount:1};
 assert.equal(preview(s,{normalize:true,owner:0,target:1}).ok,false);
 const q=preview(s,{normalize:true,owner:0,target:0});assert.ok(q.ok,q.reason);assert.deepEqual(q.state.pending,s.pending);
 s.finished=true;assert.equal(preview(s,{normalize:true,owner:0,target:0}).ok,false);
});
test('grouped card modes remain separate and inventory is migrated',()=>{
 assert.equal(makeDeck().length,160);assert.equal(makeDeck(false).length,150);
 assert.deepEqual(cardModeOptions(CARD_MAP.LIM_ZERO).map(o=>o.side),['two','plus','minus']);
 assert.equal(cardModeOptions(CARD_MAP.INT_HALF).length,6);assert.equal(cardModeOptions(CARD_MAP.INT_ALL).length,2);assert.equal(cardModeOptions(CARD_MAP.PATH_INT).length,6);
 const s=setup();s.hands[0][0]='INT_HALF';assert.ok(preview(s,{cardIndex:0,owner:0,target:0,integral:'unit'}).ok);
 assert.equal(preview(s,{cardIndex:0,owner:0,target:0,integral:'all'}).ok,false);
 s.hands[0][0]='LIM_ZERO';assert.ok(legalMoves(s,{limit:500}).some(m=>m.cardIndex===0&&m.side==='plus'));
 const old=newGame({random:()=>.37});delete old.rules62;old.hands[0][0]='LIMIT_ZERO_PLUS';old.hands[0][1]='INTEGRAL_UNIT';
 const q=normalizeGame(old);assert.equal(q.hands[0][0],'LIM_ZERO');assert.equal(q.hands[0][1],'INT_HALF');assert.deepEqual([...q.deck,...q.hands.flat()].sort(),makeDeck().sort());assert.deepEqual(normalizeGame(q),q);
});
test('all 48 routes are executable using the new groups',()=>{
 assert.equal(AWAKENING_ROUTES.length,48);
 for(const r of AWAKENING_ROUTES){let s=newGame({random:()=>.37});s.boards[0]=[r.steps[0].from,fromCard('C_EULER'),fromCard('C_NEG_EULER')];if(r.goal==='euler')s.boards[0]=[r.steps[0].from,fromCard('SIN'),fromCard('X2')];const req=r.steps.flatMap(st=>[st.id,...(st.material?[st.material]:[])]);assert.ok(req.every(id=>CARD_MAP[id].count>0));s.hands[0]=[...req,...Array(8-req.length).fill('ONE')];for(let i=0;i<r.steps.length;i++){const st=r.steps[i],last=i===r.steps.length-1,move={cardIndex:s.hands[0].indexOf(st.id),owner:0,target:0,...st.opts,...(!last?{continue:true}:{})};if(st.material)move.partnerIndex=s.hands[0].indexOf(st.material);const p=preview(s,move);assert.ok(p.ok,r.goal+': '+p.reason);if(last)assert.equal(p.effect.awakening,r.goal);else assert.ok(routeEqual(p.effect.result[0],st.to));s=p.state;}}
});
