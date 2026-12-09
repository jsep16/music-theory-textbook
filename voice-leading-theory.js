'use strict';
(function(root){
 const L='CDEFGAB',PC=[0,2,4,5,7,9,11],VOICES=['Bass','Tenor','Alto','Soprano'],RANGES=[[40,60],[48,67],[55,74],[60,79]];
 const ascii=s=>String(s??'').normalize('NFKC').replace(/♭/g,'b').replace(/♯/g,'#').replace(/♮/g,'');
 function parse(s){const m=/^([A-Ga-g])(bb|##|b|#)?([1-6])?$/.exec(ascii(s).trim());if(!m)return null;const letter=m[1].toUpperCase(),acc=m[2]||'',octave=m[3]===undefined?null:+m[3],i=L.indexOf(letter),alter=[...acc].reduce((a,c)=>a+(c==='#'?1:-1),0);return {name:letter+acc,octave,step:octave===null?null:7*octave+i,midi:octave===null?null:12*(octave+1)+PC[i]+alter};}
 function notes(s){const a=ascii(s).trim().split(/[\s,;–—]+/).filter(Boolean).map(parse);return a.length&&a.every(Boolean)?a.map(n=>n.name):null;}
 const sameSet=(a,b)=>!!a&&a.length===b.length&&new Set(a).size===a.length&&b.every(n=>a.includes(n));
 function category(a,b){a=parse(a);b=parse(b);if(!a||!b)return null;const d=(L.indexOf(b.name[0])-L.indexOf(a.name[0])+7)%7;return Math.min(d,7-d);}
 function checkTransfer(answer,q){const ps=(answer||[]).map(parse);return ps.length===4&&ps.every((p,i)=>p?.octave!==null&&p?.name===parse(q.answer[i]).name&&p?.midi===parse(q.answer[i]).midi);}
 function realization(answers,w){return w.chords.map((c,i)=>({roman:String(answers[i]?.roman||'').replace(/[\s^{}_/]/g,'')===c.roman,tones:sameSet(notes(answers[i]?.tones),c.tones)}));}
 function harmonic(w,rows){const issues=[],ps=(rows||[]).map(r=>(r||[]).map(parse));
  function issue(code,bar,voice,message){issues.push({group:'harmony',code,bar,voice,message});}
  for(let i=0;i<w.chords.length;i++){
   const c=w.chords[i],p=ps[i];if(!p||p.length!==4||p.some(n=>!n||n.octave===null)){issue('pitch-format',i+1,null,`Chord ${i+1}: enter four pitches with octave numbers, such as C4 or F#3.`);continue;}
   if(p[0].midi!==parse(c.bass).midi||p[0].name!==parse(c.bass).name)issue('fixed-bass',i+1,0,`Chord ${i+1}: keep the given bass ${c.bass}.`);
   const names=p.map(n=>n.name),extra=names.filter(n=>!c.tones.includes(n)),missing=c.tones.filter(n=>!names.includes(n));
   if(extra.length)issue('non-chord-tone',i+1,null,`Chord ${i+1}: ${[...new Set(extra)].join(', ')} does not belong to ${c.roman}. Use ${c.tones.join(', ')}.`);
   const permitted=c.roman==='V7'&&missing.length===1&&missing[0]==='D'&&names.filter(n=>n==='G').length===2 || c.roman==='I'&&missing.length===1&&missing[0]==='G'&&names.filter(n=>n==='C').length===3;
   if(missing.length&&!permitted)issue('missing-tone',i+1,null,`Chord ${i+1}: supply ${missing.join(', ')}. Inversions must include every chord member; the root-position fifth omissions described in the lesson are allowed.`);
  }
  if(ps[0]?.length===4&&ps[0].every(Boolean)&&!ps[0].every((p,i)=>p.midi===parse(w.model[0][i]).midi&&p.name===parse(w.model[0][i]).name))issue('given-chord',1,null,'Keep the supplied first chord unchanged.');
  return {ok:issues.length===0,issues,parsed:ps};
 }
 function finalChecks(w,rows){const h=harmonic(w,rows);if(!h.ok)return {ok:false,issues:h.issues,advice:[],groups:['harmony','tendency','independence','spacing','lines']};const ps=h.parsed,issues=[],advice=[];
  const add=(group,code,bar,message)=>issues.push({group,code,bar,message});
  for(let i=0;i<ps.length;i++){
   const p=ps[i],c=w.chords[i];p.forEach((n,v)=>{if(n.midi<RANGES[v][0]||n.midi>RANGES[v][1])add('spacing','range',i+1,`Chord ${i+1}: ${VOICES[v]} is outside the exercise's working range.`);});
   for(let v=0;v<3;v++)if(p[v].midi>p[v+1].midi)add('spacing','crossing',i+1,`Chord ${i+1}: ${VOICES[v]} crosses above ${VOICES[v+1]}.`);
   for(let v=1;v<3;v++)if(p[v+1].midi-p[v].midi>12)add('spacing','upper-spacing',i+1,`Chord ${i+1}: ${VOICES[v]} and ${VOICES[v+1]} are more than an octave apart.`);
   if(p.filter(n=>n.name==='B').length>1)add('tendency','doubled-leading',i+1,`Chord ${i+1}: avoid doubling the leading tone B in this exercise.`);
   if(c.roman==='V7'&&p.filter(n=>n.name==='F').length>1)add('tendency','doubled-seventh',i+1,`Chord ${i+1}: avoid doubling the chordal seventh F.`);
  }
  const sign=x=>Math.sign(x);
  for(let i=0;i<ps.length-1;i++){
   const a=ps[i],b=ps[i+1],move=a.map((n,v)=>b[v].midi-n.midi),where=`Chords ${i+1}–${i+2}`;
   for(let lo=0;lo<4;lo++)for(let hi=lo+1;hi<4;hi++){
    if(!move[lo]||sign(move[lo])!==sign(move[hi]))continue;
    const ia=a[hi].midi-a[lo].midi,ib=b[hi].midi-b[lo].midi,da=(a[hi].step-a[lo].step+70)%7,db=(b[hi].step-b[lo].step+70)%7;
    if(ia%12===7&&ib%12===7&&da===4&&db===4)add('independence','parallel-fifths',i+2,`${where}: parallel perfect fifths between ${VOICES[lo]} and ${VOICES[hi]}.`);
    if(ia%12===0&&ib%12===0&&da===0&&db===0)add('independence','parallel-octaves',i+2,`${where}: parallel octaves or unisons between ${VOICES[lo]} and ${VOICES[hi]}.`);
   }
   for(let v=0;v<3;v++)if(b[v].midi>a[v+1].midi||b[v+1].midi<a[v].midi)add('independence','overlap',i+2,`${where}: overlap between ${VOICES[v]} and ${VOICES[v+1]}.`);
   if(move[0]&&sign(move[0])===sign(move[3])&&[0,7].includes((b[3].midi-b[0].midi)%12)&&Math.abs(b[3].step-a[3].step)>1)add('independence','direct-perfect',i+2,`${where}: outer voices approach a perfect interval in similar motion while the soprano leaps. Try contrary motion or a soprano step.`);
   if(w.chords[i].roman.startsWith('V')&&['I','vi'].includes(w.chords[i+1].roman))a.forEach((n,v)=>{
    if(n.name==='B'&&(b[v].name!=='C'||move[v]!==1))add('tendency','leading-resolution',i+2,`${where}: ${VOICES[v]} B should rise to C in this exercise.`);
    if(w.chords[i].roman==='V7'&&n.name==='F'&&(b[v].name!=='E'||b[v].step-n.step!==-1))add('tendency','seventh-resolution',i+2,`${where}: ${VOICES[v]} F should resolve down by step to E.`);
   });
   for(let v=1;v<4;v++){
    const dist=Math.abs(move[v]),generic=Math.abs(b[v].step-a[v].step)%7,allowed=[[0,12],[1,2],[3,4],[5],[7],[8,9],[10,11]][generic];
    if(dist>7||!allowed.includes(dist%12))add('lines','awkward-leap',i+2,`${where}: check the ${VOICES[v]} leap. Prefer a step or a smaller, consonant leap.`);
    if(w.chords[i+1].tones.includes(a[v].name)&&move[v])advice.push(`${where}: ${VOICES[v]} could try retaining common tone ${a[v].name}; a different good solution may also work.`);
   }
   if(Math.abs(move[0])>12)add('lines','bass-leap',i+2,`${where}: the bass leaps more than an octave.`);
  }
  return {ok:issues.length===0,issues,advice:[...new Set(advice)],groups:['harmony','tendency','independence','spacing','lines']};
 }
 const api={parse,notes,sameSet,category,checkTransfer,realization,harmonic,finalChecks,VOICES,RANGES};root.VoiceLeadingTheory=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
