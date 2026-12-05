import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview} from '../engine.js';
import {x,fromCard} from '../game-math.js';
import {feedbackEnglish} from '../operation-feedback.js';
test('global derivative retains diagnostics for mathematically unsupported operations',()=>{
 const s=newGame({random:()=>.37});const unknown={t:'f',f:'UnimplementedFunction',arg:x()};
 s.boards[0]=[x(),unknown,unknown];s.hands[0][0]='NABLA';const before=JSON.stringify(s),r=preview(s,{cardIndex:0,owner:0,target:null});
 assert.equal(r.ok,false);assert.deepEqual(r.failures.map(f=>f.index),[1,2]);assert.equal(JSON.stringify(s),before);
 s.awakened[0]=['basel'];s.achievements[0]=['basel'];s.boards[1]=[x(),fromCard('SIN')];const p=preview(s,{offering:'basel',owner:1});assert.ok(p.ok,p.reason);assert.deepEqual(p.effect.skipped,[1]);assert.equal(p.effect.failures[0].index,1);
 assert.equal(feedbackEnglish('全体微分：2個の基底で演算不可'),'2 basis operation(s) failed.');
});
