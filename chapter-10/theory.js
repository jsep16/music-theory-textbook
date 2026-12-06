'use strict';
const CadenceTheory=(()=>{
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function parse(raw){const s=raw.replace(/♭/g,'b').replace(/♯/g,'#').replace(/♮/g,''),m=/^([a-g])(bb|##|b|#)?([1-6])?$/i.exec(s);if(!m)return null;return {name:m[1].toUpperCase()+(m[2]||'').toLowerCase(),letter:m[1].toUpperCase(),acc:(m[2]||'').toLowerCase(),octave:m[3]?+m[3]:null};}
 const tokens=s=>String(s).trim().split(/[\s,+;]+/).filter(Boolean);
 const roman=s=>String(s).normalize('NFKC').trim().replace(/\s/g,'');
 function chord(raw,expected){const ps=tokens(raw).map(parse),names=new Set(ps.filter(Boolean).map(p=>p.name)),want=new Set(expected.map(n=>parse(n).name));return ps.length>=want.size&&ps.every(Boolean)&&names.size===want.size&&[...want].every(n=>names.has(n));}
 function check(q,answer,kind){
  if(kind!=='progressions')return {ok:answer.type===q.answer,attempted:!!answer.type};
  const ok=q.chords.map((c,i)=>q.mode==='notate'?chord(answer.notes[i]||'',c):roman(answer.notes[i]||'')===q.romans[i]);return {ok:ok.every(Boolean),fields:ok,attempted:answer.notes.some(v=>v.trim())};
 }
 function svg(raw,glyph){
  let previous=null,octave=4;const ps=tokens(raw).slice(0,6).map(parse).filter(Boolean).map(p=>{const i='CDEFGAB'.indexOf(p.letter);if(p.octave!==null)octave=p.octave;else if(previous!==null&&i<=previous)octave++;previous=i;return {...p,octave,step:octave*7+i};});
  const ys=ps.map(p=>145-(p.step-30)*6),top=Math.min(40,...ys.map(y=>y-25)),bottom=Math.max(200,...ys.map(y=>y+25));let out='';for(let j=0;j<5;j++)out+=`<line x1="8" y1="${145-j*12}" x2="252" y2="${145-j*12}" stroke="#62726c" stroke-width=".8"/>`;
  out+=`<path d="${esc(glyph)}" transform="translate(20,133) scale(.042,-.042)" fill="#143d3a"/>`;
  ps.forEach((p,i)=>{const y=ys[i],step=p.step-30,x=173;for(let s=-2;s>=step;s-=2)out+=`<path d="M${x-11} ${145-s*6}h22" stroke="#143d3a"/>`;for(let s=10;s<=step;s+=2)out+=`<path d="M${x-11} ${145-s*6}h22" stroke="#143d3a"/>`;out+=`<ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" fill="none" stroke="#143d3a" stroke-width="2" transform="rotate(-12 ${x} ${y})"/>`;if(p.acc)out+=`<text x="${145-i%2*15}" y="${y+7}" font-size="22" text-anchor="end" fill="#143d3a">${p.acc.replace(/b/g,'♭').replace(/#/g,'♯')}</text>`;});
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${top} 260 ${bottom-top}" role="img" aria-label="Chord entry: ${esc(raw||'empty staff')}">${out}</svg>`;
 }
 return {esc,parse,tokens,roman,chord,check,svg};
})();
if(typeof module!=='undefined')module.exports=CadenceTheory;
