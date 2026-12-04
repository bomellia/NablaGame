// The exact same square viewBox and outer rim as ordinary seals.
// Geometry is deterministic, not a game statistic. All artwork stays inside r=79.
import {AWAKENING_EFFECTS} from './awakening.js?v=0.60';
import {ACHIEVEMENTS} from './special-values.js?v=0.60';
import {rune} from './sigil.js?v=0.54';
import {mathMarkup,escapeText as esc} from './latex.js?v=0.60';
const designs={
 zeta4:['series',12,'#e6cc94'],eta2:['series',9,'#e5b58b'],beta3:['series',7,'#a7d5c0'],gamma3:['special',7,'#e3ad91'],zetaNeg1:['special',9,'#baa6ed'],cauchyReal:['integral',10,'#b5dfce'],fresnelSin:['integral',9,'#d6b8df'],laplaceSin:['integral',5,'#c8cb8f'],laplaceCos:['integral',7,'#9fbcdc'],expLimit:['limit',5,'#f1b586'],cosLimit:['limit',6,'#b8d8a8'],logLimit:['limit',8,'#c0badf'],
 basel:['series',6,'#f4d27f'],alternating:['series',8,'#e8bd76'],leibniz:['series',10,'#f4e0a2'],trivialzero:['series',4,'#e4bced'],
 gaussian:['integral',8,'#f3cf83'],dirichlet:['integral',6,'#e8dba2'],fresnel:['integral',12,'#e9be92'],
 gammahalf:['special',5,'#f0c77c'],betahalf:['special',6,'#f5df97'],
 euler:['complex',5,'#e8c2fa'],cauchy:['complex',8,'#a9d8e0'],sinclimit:['limit',4,'#c8e2af']
};
const pt=(r,a)=>[+(r*Math.cos(a*Math.PI/180)).toFixed(3),+(r*Math.sin(a*Math.PI/180)).toFixed(3)];
const poly=(r,n,phase=0,step=1)=>Array.from({length:n},(_,i)=>pt(r,phase-90+i*360*step/n).join(',')).join(' ');
const circle=(r,cls='aw-ring')=>'<circle r="'+r+'" class="'+cls+'"/>';
export function splitEquation(latex){
 const parts=[];let depth=0,start=0;
 for(let i=0;i<latex.length;i++){
  if(latex[i]==='\\'&&['{','}','='].includes(latex[i+1])){i++;continue;}
  if(latex[i]==='{')depth++;
  else if(latex[i]==='}')depth--;
  else if(latex[i]==='='&&depth===0){parts.push(latex.slice(start,i));start=i;}
 }
 parts.push(latex.slice(start));return parts;
}
export function awakenedArt(id){
 const a=ACHIEVEMENTS[id];if(!a)return '';
 const [family,n,color]=designs[id]||['special',6,'#f4d27f'];
 const lines=[circle(79,'seal-rim aw-outer'),circle(74),circle(68,'aw-guide')];
 // Border ornaments, with a clear center reserved for the mathematical inscription.
 for(let i=0;i<n;i++){
  const angle=360*i/n,[x,y]=pt(62,angle-90);
  lines.push('<g transform="rotate('+angle+')" class="aw-ornament"><path d="M-5 -72 L0 -77 5 -72 0 -65Z"/><path d="M-8 -62 L0 -57 8 -62"/></g>');
  lines.push('<circle cx="'+x+'" cy="'+y+'" r="1.6" class="aw-dot"/>');
 }
 if(family==='series'){
  lines.push('<polygon points="'+poly(65,n)+'" class="aw-geometry"/>','<polygon points="'+poly(65,n,180/n)+'" class="aw-geometry fine"/>');
 }else if(family==='integral'){
  for(let i=0;i<n;i++)lines.push('<ellipse cx="0" cy="-55" rx="9" ry="11" transform="rotate('+(360*i/n)+')" class="aw-geometry"/>');
  lines.push(circle(59,'aw-guide'));
 }else if(family==='special'){
  lines.push('<polygon points="'+poly(65,n)+'" class="aw-geometry"/>','<polygon points="'+poly(61,n,180/n)+'" class="aw-geometry"/>');
  for(let i=0;i<n;i++)lines.push('<path transform="rotate('+(i*360/n)+')" d="M-10 -61 Q0 -45 10 -61" class="aw-geometry"/>');
 }else if(family==='complex'){
  lines.push('<polygon points="'+poly(64,n)+'" class="aw-geometry"/>','<polygon points="'+poly(64,n,180/n)+'" class="aw-geometry fine"/>');
  for(let i=0;i<4;i++)lines.push('<path transform="rotate('+(i*90)+')" d="M0 -79V-57 M-4 -68H4" class="aw-geometry"/>');
 }else{
  for(let i=0;i<4;i++)lines.push('<path transform="rotate('+(i*90)+')" d="M-22 -63 L0 -53 22 -63 M-9 -70 L0 -64 9 -70" class="aw-geometry"/>');
  lines.push(circle(61,'aw-guide'));
 }
 // One stable SVG coordinate system for both geometry and text. The foreignObject
 // scales with the rim, including on narrow screens and in the inspect dialog.
 const label=rune(a.name),eq=splitEquation(a.latex).map(part=>'<span class="aw-eq-line">'+mathMarkup(part,part)+'</span>').join('');
 return '<svg viewBox="-84 -84 168 168" class="sigil awakened-art" data-aw-family="'+family+'" data-aw-id="'+esc(id)+'" style="--aw-accent:'+color+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+lines.join('')+'<foreignObject x="-54" y="-39" width="108" height="78"><div xmlns="http://www.w3.org/1999/xhtml" class="awakened-inscription"><span class="awakened-name">'+esc(label)+'</span><span class="aw-effect">'+mathMarkup(AWAKENING_EFFECTS[id].latex,AWAKENING_EFFECTS[id].label)+'</span><span class="awakened-equation'+(a.latex.length>43?' long-equation':'')+'">'+eq+'</span></div></foreignObject></svg>';
}
