import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,legalMoves,chooseComMove,ACHIEVEMENTS} from '../engine.js';
import {x,fromCard,infiniteIntegral} from '../game-math.js';
import {splitEquation,awakenedArt} from '../awakening-art.js';
import {previewVariants} from '../formula-preview.js';
import {cardLatex,mathMarkup} from '../latex.js';
const setup=()=>{
 const s=newGame({random:()=>.37});s.turn=0;
 s.boards[0]=[x(),fromCard('SIN')];s.awakened[0]=['basel'];s.achievements[0]=['basel'];
 s.boards[1]=[x(),fromCard('X2'),fromCard('C_EULER')];s.awakened[1]=['cauchy'];s.achievements[1]=['cauchy'];return s;
};
const move={cardIndex:0,owner:1,target:null,offering:'basel'};
test('field infinite integral consumes one seal, preserves unknown expressions and enemy awakening',()=>{
 const s=setup(),p=preview(s,{...move,offeringOp:'AW_FIELD_INF'});
 assert.ok(p.ok,p.reason);assert.equal(p.effect.erased,2);assert.deepEqual(p.effect.skipped,[2]);
 assert.equal(p.state.boards[1].length,1);assert.deepEqual(p.state.awakened[0],[]);assert.deepEqual(p.state.awakened[1],['cauchy']);
 assert.deepEqual(infiniteIntegral(fromCard('EXP')),fromCard('EXP'));assert.throws(()=>infiniteIntegral(fromCard('SIN')));
});
test('field limit and repeated integral, plus COM selects a certified winning offering',()=>{
 const s=setup(),p=preview(s,{...move,offeringOp:'AW_FIELD_LIMIT',limitType:'LIM_ZERO',side:'two'});
 assert.ok(p.ok,p.reason);assert.equal(p.effect.erased,2);
 assert.ok(preview(s,{...move,offeringOp:'AW_FIELD_INTEGRATE',n:2}).ok);
 assert.ok(legalMoves(s,{limit:48}).some(m=>m.offeringOp==='AW_FIELD_INF'&&m.owner===1));
 s.boards[1]=[x(),fromCard('X2')];const m=chooseComMove(s,{now:()=>0,workBudget:20});
 assert.equal(m.offeringOp,'AW_FIELD_INF');assert.equal(preview(s,m).state.winner,0);
 s.boards[1]=[fromCard('SIN'),fromCard('COS')];assert.equal(preview(s,{...move,offeringOp:'AW_FIELD_INF'}).ok,false);
 s.pending={phase:'chain',owner:1,target:0,spent:[]};assert.equal(preview(s,{...move,offeringOp:'AW_FIELD_LIMIT',limitType:'LIM_ZERO',side:'two'}).ok,false);
});
test('contour subscript equals is not an equation split and complex previews keep complete multiline option',()=>{
 const eq=ACHIEVEMENTS.cauchy.latex,parts=splitEquation(eq);
 assert.equal(parts.length,2);assert.equal(parts.join(''),eq);assert.ok(parts[0].includes('|z|=2'));
 assert.ok(awakenedArt('cauchy').includes('long-equation'));
 const v=previewVariants(fromCard('C_EULER'))[0];assert.equal(v.complete,true);assert.ok(v.latex.includes('\\begin{gathered}'));
 assert.ok(cardLatex('AW_FIELD_INF').includes('\\infty'));
 const old=globalThis.window;globalThis.window={katex:{renderToString(_s,o){assert.equal(o.throwOnError,true);throw Error('parse');}}};
 try{assert.equal(mathMarkup('bad','readable'),'readable');}finally{globalThis.window=old;}
});
