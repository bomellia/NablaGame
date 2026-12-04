import {newGame,chooseComMove,preview} from './engine.js';
import {expressionSize} from './game-math.js';
const [matches=12,cap=40,seed=123456,budget=220]=process.argv.slice(2).map(Number);
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const rows=[];
for(let k=0;k<matches;k++){
 const random=rng(seed+k*71);Math.random=random;
 let s=newGame({random,difficulty:'normal',extended:true}),steps=0,max=0,sum=0,count=0,uses=0,swaps=0;
 while(!s.finished&&s.turns<cap&&steps<cap*4){
  const move=chooseComMove(s,{now:()=>0,workBudget:budget}),p=preview(s,move);
  if(!p.ok)throw Error(p.reason);if(move.offering)uses++;if(move.discard)swaps++;s=p.state;steps++;
  for(const e of s.boards.flat()){const n=expressionSize(e);max=Math.max(max,n);sum+=n;count++;}
 }
 const row={seed:seed+k*71,turns:s.turns,steps,finished:s.finished,winner:s.winner,achievements:s.achievements.flat(),uses,swaps,maxNodes:max,meanNodes:count?sum/count:0};rows.push(row);console.log(JSON.stringify(row));
}
const frequencies={};for(const r of rows)for(const id of r.achievements)frequencies[id]=(frequencies[id]||0)+1;
console.log(JSON.stringify({matches,finished:rows.filter(r=>r.finished).length,withAwakening:rows.filter(r=>r.achievements.length).length,distinct:Object.keys(frequencies).length,frequencies,maxNodes:Math.max(...rows.map(r=>r.maxNodes)),meanNodes:rows.reduce((n,r)=>n+r.meanNodes,0)/matches},null,2));
