import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,awakeningRoutes,ACHIEVEMENTS} from '../engine.js';
import {fromCard,x} from '../game-math.js';
import {sealMarkup,rune} from '../sigil.js';
import {awakenedArt} from '../awakening-art.js';

test('awakened geometry shares ordinary viewBox and outer radius, with unique designs',()=>{
 const shapes=Object.keys(ACHIEVEMENTS).map(awakenedArt);
 assert.match(sealMarkup(x()),/viewBox="-84 -84 168 168"/);
 for(const s of shapes){assert.match(s,/viewBox="-84 -84 168 168"/);assert.match(s,/r="79"/);assert.match(s,/foreignObject/);}
 assert.equal(new Set(shapes.map(s=>s.split('<foreignObject')[0].replace(/data-aw-id="[^"]+"/,'').replace(/style="[^"]+"/,''))).size,shapes.length);
});
test('HINT selects directly, ROUTE chooses a legal awakening move without execution, and commit plays a single cue',async()=>{
 const state=newGame({random:()=>.37});
 state.boards[0]=[fromCard('RECIP_X'),fromCard('GAUSS'),fromCard('COS')];
 state.boards[1]=[fromCard('X'),fromCard('SIN')];
 state.awakened[0]=['euler'];state.achievements[0]=['euler'];
 state.hands[0]=['SIGMA','AFFINE','INTEGRAL','POWER','ONE','DIFF','EVAL','LIMIT'];
 let stored=JSON.stringify(state);
 const handlers={},nodes=new Map(),timers=[];
 const node=id=>{if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',value:'normal',checked:true,hidden:true,scrollLeft:0,classList:{toggle(){},add(){}},querySelector(){return null},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)};
 const oldSet=globalThis.setTimeout,oldClear=globalThis.clearTimeout,oldWorker=globalThis.Worker;
 globalThis.document={getElementById:node,addEventListener:(name,fn)=>handlers[name]=fn};globalThis.window={addEventListener(){}};
 globalThis.localStorage={getItem:()=>stored,setItem:(_,value)=>stored=value};globalThis.confirm=()=>true;
 globalThis.setTimeout=(fn,delay)=>{timers.push({fn,delay});return timers.length};globalThis.clearTimeout=()=>{};
 globalThis.Worker=class{postMessage(){} terminate(){}};
 try{
  await import('../ui.js');
  const click=(dataset={},id='')=>handlers.click({target:{closest:()=>({dataset,id})}});
  assert.ok(node('player').innerHTML.includes('4/4 '+rune('SEALS')));
  assert.match(node('player').innerHTML,/class="sigil awakened-art"/);
  assert.match(node('action-panel').innerHTML,/id="route-btn"/);
  click({},'hint-btn');assert.notEqual(node('hint-dialog').open,true);assert.match(node('action-panel').innerHTML,/id="act-btn"/);assert.equal(JSON.parse(stored).achievements[0].length,1);
  click({},'cancel-btn');click({},'route-btn');assert.equal(node('hint-dialog').open,true);assert.match(node('hint-body').innerHTML,/覚醒へのヒント/);assert.doesNotMatch(node('hint-body').innerHTML,/対戦のヒント/);
  const seen=new Set(),suggestions=[];
  for(const r of awakeningRoutes(state,0)){if(r.achieved||r.matched<0||seen.has(r.goal))continue;seen.add(r.goal);suggestions.push(r)}
  suggestions.sort((a,b)=>Number(b.legal)-Number(a.legal)||(a.remaining+2*a.missing.length)-(b.remaining+2*b.missing.length));
  const i=suggestions.findIndex(r=>r.legal&&r.remaining===1);assert.ok(i>=0);
  click({hintRoute:String(i)});assert.equal(node('hint-dialog').open,false);assert.match(node('action-panel').innerHTML,/id="act-btn"/);assert.equal(JSON.parse(stored).achievements[0].length,1);
  click({},'act-btn');assert.ok(JSON.parse(stored).achievements[0].includes(suggestions[i].goal));assert.equal(node('awakening-cue').hidden,false);
  assert.match(node('awakening-cue').innerHTML,/aw-cue-before/);assert.match(node('awakening-cue').innerHTML,/aw-cue-after/);assert.equal(timers.filter(t=>t.delay===1700).length,1);
 }finally{globalThis.setTimeout=oldSet;globalThis.clearTimeout=oldClear;globalThis.Worker=oldWorker;delete globalThis.document;delete globalThis.window;delete globalThis.localStorage;delete globalThis.confirm;}
});
