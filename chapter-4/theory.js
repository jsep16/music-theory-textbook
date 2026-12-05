'use strict';
const ScaleTheory=(()=>{
 const letters='CDEFGAB';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function parse(s){const m=/^([a-g])([#b]{0,2})([0-8])?$/i.exec(s.replace(/♭/g,'b').replace(/♯/g,'#').replace(/♮/g,''));if(!m)return null;const letter=m[1].toUpperCase(),acc=m[2].toLowerCase();if(acc.includes('#')&&acc.includes('b'))return null;const octave=m[3]===undefined?null:Number(m[3]);return {letter,acc,octave,name:letter+acc,step:octave===null?null:octave*7+letters.indexOf(letter)};}
 const tokens=raw=>raw.trim()?raw.trim().split(/[\s,+;]+/).filter(Boolean):[];
 function sequence(raw,expected){
  const input=tokens(raw),bad=[];
  for(let i=0;i<Math.max(input.length,expected.length);i++){const n=input[i]&&parse(input[i]),e=expected[i]&&parse(expected[i]);if(!n||!e||n.name!==e.name||(n.octave!==null&&n.octave!==e.octave))bad.push(i+1);}
  return {ok:bad.length===0,bad,count:input.length,expectedCount:expected.length};
 }
 function check(q,answer,kind){
  if(kind==='identify')return {ok:q.accepted_types.includes(answer.type),attempted:!!answer.type};
  const directions=kind==='inline'?['ascending']:['ascending','descending'];const result=Object.fromEntries(directions.map(d=>[d,sequence(answer[d]||'',q[d])]));
  return {ok:directions.every(d=>result[d].ok),attempted:directions.some(d=>(answer[d]||'').trim()),directions:result};
 }
 function pitches(raw,root,descending){
  let previous=null,octave=parse(root).octave+(descending?1:0);
  return tokens(raw).slice(0,16).map(t=>{const p=parse(t);if(!p)return null;const i=letters.indexOf(p.letter);if(p.octave!==null)octave=p.octave;else if(previous!==null&&(descending?i>=previous:i<=previous))octave+=descending?-1:1;previous=i;return {...p,octave,step:octave*7+i};});
 }
 function svg(raw,root,descending,treble){
  const notes=pitches(raw,root,descending),width=600,start=68,spacing=(width-105)/Math.max(7,notes.length-1),bottom=146;
  let inner='';for(let i=0;i<5;i++)inner+=`<line x1="8" y1="${bottom-i*12}" x2="590" y2="${bottom-i*12}" stroke="#62726c" stroke-width=".8"/>`;
  inner+=`<path d="${esc(treble)}" transform="translate(13,${bottom-12}) scale(.043,-.043)" fill="#143d3a"/>`;
  notes.forEach((n,i)=>{const x=start+i*spacing;if(!n){inner+=`<text x="${x}" y="119" text-anchor="middle" fill="#854315">?</text>`;return;}const step=n.step-30,y=bottom-step*6;if(step < -12||step>18)return;
   for(let s=-2;s>=step;s-=2)inner+=`<line x1="${x-10}" y1="${bottom-s*6}" x2="${x+10}" y2="${bottom-s*6}" stroke="#143d3a"/>`;
   for(let s=10;s<=step;s+=2)inner+=`<line x1="${x-10}" y1="${bottom-s*6}" x2="${x+10}" y2="${bottom-s*6}" stroke="#143d3a"/>`;
   // The open notehead has no white fill, so staff/ledger lines cross its center.
   inner+=`<ellipse cx="${x}" cy="${y}" rx="7" ry="4.6" fill="none" stroke="#143d3a" stroke-width="2.1" transform="rotate(-12 ${x} ${y})"/>`;
   if(n.acc)inner+=`<text x="${x-21}" y="${y+6}" font-size="22" fill="#143d3a">${n.acc.replace(/b/g,'♭').replace(/#/g,'♯')}</text>`;
   inner+=`<text x="${x}" y="210" text-anchor="middle" font-size="13" fill="#62726c">${esc(n.name.replace(/b/g,'♭').replace(/#/g,'♯')+n.octave)}</text>`;
  });
  return `<svg viewBox="0 0 600 232" role="img" aria-label="${descending?'Descending':'Ascending'} entry: ${esc(raw||'empty staff')}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
 }
 return {esc,parse,tokens,sequence,check,pitches,svg};
})();
if(typeof module!=='undefined')module.exports=ScaleTheory;
