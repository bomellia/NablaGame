import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame} from '../engine.js';
import {fromCard} from '../game-math.js';
test('awakening roots, own hand arithmetic and generic power options',async()=>{
 const state=newGame({random:()=>.37});state.boards[0]=[fromCard('SIN'),fromCard('C_LINEAR'),fromCard('EXP')];state.hands[0]=['DIV','X','SIGMA','AFFINE','POWER','INTEGRAL','EVAL','LIMIT'];
 let stored=JSON.stringify(state);const handlers={},nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',value:'normal',checked:true,scrollLeft:0,classList:{toggle(){},add(){}},querySelector(){return null},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id);};
 globalThis.document={getElementById:node,addEventListener:(name,fn)=>handlers[name]=fn};globalThis.window={addEventListener(){}};globalThis.localStorage={getItem:()=>stored,setItem:(_,value)=>{stored=value;}};globalThis.confirm=()=>true;
 try{
  await import('../ui.js');const click=(dataset={},id='')=>handlers.click({target:{closest:()=>({dataset,id})}});
  click({},'routes-btn');assert.equal(node('routes-dialog').open,true);assert.match(node('routes-body').innerHTML,/route-root/);assert.match(node('routes-body').innerHTML,/不足札/);assert.equal((node('routes-body').innerHTML.match(/class="route-goal"/g)||[]).length,12);
  click({},'close-routes');click({card:'0'});click({owner:'0',index:'0'});click({card:'1'});assert.match(node('action-panel').innerHTML,/effect-formula/);assert.match(node('action-panel').innerHTML,/act-btn/);
  click({},'cancel-btn');click({card:'4'});click({owner:'0',index:'1'});handlers.change({target:{dataset:{generic:'power'},value:'-1'}});assert.match(node('action-panel').innerHTML,/data-generic="power"/);assert.match(node('action-panel').innerHTML,/effect-formula/);
 }finally{delete globalThis.document;delete globalThis.window;delete globalThis.localStorage;delete globalThis.confirm;}
});
