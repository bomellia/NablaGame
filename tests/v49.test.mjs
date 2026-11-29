import test from 'node:test';
import assert from 'node:assert/strict';
import {x,constant as n,add,mul,fn,pow,simplify,reduceBasis,complex} from '../game-math.js';
import {newGame,preview,normalizeGame} from '../engine.js';
import {toLatex} from '../latex.js';
const X=x(),eq=(a,b)=>assert.deepEqual(simplify(a),simplify(b));
const rawSum={t:'a',v:[{t:'m',v:[n(-1),{t:'a',v:[X,n(-1)]}]},n(-1)]};
test('screenshot expression and like-term collection across scalar brackets',()=>{
 eq(rawSum,mul(n(-1),X));assert.equal(toLatex(simplify(rawSum)),'-x');
 eq(add(mul(n(-1),add(X,n(-1))),n(-1)),mul(n(-1),X));
 const s=fn('sin',X),c=fn('cos',X);
 eq(add(mul(n(2),add(s,c)),mul(n(-3),s),mul(n(-2),c)),mul(n(-1),s));
 eq(add(mul(n(-2),add(s,n(3))),mul(n(2),s),n(6)),n(0));
 eq(add(mul(n(2),add(X,n(1))),mul(n(-3),add(X,n(1)))),add(mul(n(-1),X),n(-1)));
});
test('no expansion of products with multiple nonconstant factors or powers',()=>{
 const p=mul(add(X,n(1)),add(X,n(-1)));
 assert.equal(simplify(p).t,'m');
 assert.equal(simplify(pow(add(X,n(1)),3)).t,'p');
 const t=add(p,n(1));assert.ok(t.t==='a'&&t.v.some(v=>v.t==='m'));
});
test('old saves and basis dependence use simplified expressions',()=>{
 const s=newGame();s.boards[1]=[rawSum,fn('sin',X)];
 const a=normalizeGame(s);eq(a.boards[1][0],mul(n(-1),X));assert.equal(a.boards[1].length,2);
 assert.deepEqual(reduceBasis([X,rawSum]).removed,[1]);
 const z=add(complex(add(X,n(1)),fn('sin',X)),complex(mul(n(-1),add(X,n(1))),mul(n(-1),fn('sin',X))));eq(z,n(0));
});
test('actual add and subtract cards collect terms before displaying and reducing',()=>{
 const s=newGame();s.hands[0][0]='ADD';s.hands[0][1]='SUB';
 const a=fn('sin',X),b=fn('cos',X);
 s.boards[1]=[mul(n(-2),add(a,b)),mul(n(3),a)];
 let p=preview(s,{cardIndex:0,owner:1,target:0,otherTarget:1});assert.ok(p.ok,p.reason);
 eq(p.effect.result[0],add(a,mul(n(-2),b)));
 p=preview(s,{cardIndex:1,owner:1,target:0,otherTarget:1});assert.ok(p.ok,p.reason);
 eq(p.effect.result[0],add(mul(n(-5),a),mul(n(-2),b)));
});
