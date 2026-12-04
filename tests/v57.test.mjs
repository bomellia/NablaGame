import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,preview,legalMoves} from '../engine.js';
import {x,constant as n,fn,gameLog,complex,mul,add,fromCard,simplify} from '../game-math.js';
const X=x(),eq=(a,b)=>assert.deepEqual(simplify(a),simplify(b));
test('LOG recognizes positive and negative Euler phases without expanding the principal branch',()=>{
 eq(gameLog(fromCard('C_EULER')),complex(n(0),X));
 eq(gameLog(fromCard('C_NEG_EULER')),complex(n(0),mul(n(-1),X)));
 const u=add(mul(n(2),X),n(1));
 eq(gameLog(fn('exp',complex(X,u))),complex(X,u));
 eq(gameLog(complex(mul(n(2),fn('cos',X)),mul(n(-2),fn('sin',X)))),complex(n(Math.log(2)),mul(n(-1),X)));
 assert.notDeepEqual(fn('log',fromCard('C_NEG_EULER')),gameLog(fromCard('C_NEG_EULER')));
 const notEuler=complex(fn('cos',X),mul(n(2),fn('sin',X)));
 eq(gameLog(notEuler),fn('log',notEuler));
});
test('LOG attack on the screenshot Euler basis removes the dependent direction',()=>{
 const s=newGame({random:()=>.37});s.turn=0;
 s.boards[1]=[X,fromCard('C_NEG_EULER')];s.hands[0][0]='LOG';
 const m={cardIndex:0,owner:1,target:1},p=preview(s,m);
 assert.ok(p.ok,p.reason);eq(p.effect.result[0],complex(n(0),mul(n(-1),X)));
 assert.deepEqual(p.state.boards[1],[X]);assert.equal(p.effect.erased,1);assert.equal(p.state.pending.phase,'bonus');
 assert.ok(legalMoves(s).some(m=>m.cardIndex===0&&m.owner===1&&m.target===1));
});
