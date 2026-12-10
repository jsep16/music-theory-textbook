'use strict';
(()=>{
 const D=globalThis.VOICE_PRACTICE_DATA,T=globalThis.VoiceLeadingTheory;if(!D||!T)return;
 const media=[...document.querySelectorAll('audio,video')];media.forEach(p=>p.addEventListener('play',()=>media.forEach(q=>{if(q!==p)q.pause();})));
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function score(rows,label,options={}){const width=620,baseB=230,baseT=105,start=88,span=(width-start-16)/rows.length;let out='';
  const romanText=r=>esc(r).replace(/([67])$/, '<tspan baseline-shift="super" font-size="12">$1</tspan>');
  function staff(y,clef){for(let j=0;j<5;j++)out+=`<path d="M20 ${y-j*12}H604" stroke="#62726c" stroke-width=".8"/>`;out+=`<path d="${D.glyphs[clef]}" transform="translate(28 ${y-(clef==='bass'?36:12)}) scale(.048 -.048)" fill="#143d3a"/>`;}
  staff(baseT,'treble');staff(baseB,'bass');
  rows.forEach((r,i)=>{const x=start+span*(i+.5);out+=`<text x="${x}" y="18" text-anchor="middle" font-size="12" fill="#62726c">${i+1}</text>`;
   if(options.romans)out+=`<text class="score-roman" x="${x}" y="42" text-anchor="middle" font-size="19" fill="#143d3a">${romanText(options.romans[i])}</text>`;
   if(options.figures)options.figures[i].forEach((f,j)=>out+=`<text x="${x}" y="${268+j*15}" text-anchor="middle" font-size="16" fill="#143d3a">${esc(f)}</text>`);
   r.forEach((s,v)=>{const p=T.parse(s);if(!p||p.octave===null)return;const step=p.step-(v<2?18:30),base=v<2?baseB:baseT,y=base-step*6,up=v===1||v===3;
    for(let st=-2;step<0&&st>=step;st-=2)out+=`<path d="M${x-11} ${base-st*6}h22" stroke="#143d3a"/>`;
    for(let st=10;step>8&&st<=step;st+=2)out+=`<path d="M${x-11} ${base-st*6}h22" stroke="#143d3a"/>`;
    out+=`<ellipse cx="${x}" cy="${y}" rx="7.6" ry="4.6" transform="rotate(-12 ${x} ${y})" fill="none" stroke="#143d3a" stroke-width="2"/><path d="M${x+(up?7:-7)} ${y}v${up?-35:35}" stroke="#143d3a" stroke-width="1.2"/>`;
    const acc=p.name.slice(1);if(acc)out+=`<text x="${x-16-(v%2)*10}" y="${y+6}" text-anchor="end" font-size="20">${esc(acc.replace(/b/g,'♭').replace(/#/g,'♯'))}</text>`;
   });out+=`<path d="M${start+span*(i+1)} 57v48m0 77v48" stroke="#62726c"/>`;
  });
  if(options.roots)options.categories.forEach((cat,i)=>{const x=start+span*(i+1);out+=`<text class="score-root" x="${x}" y="306" text-anchor="middle" font-size="15" fill="#143d3a">${esc(options.roots[i])} → ${esc(options.roots[i+1])}</text><text class="score-movement" x="${x}" y="328" text-anchor="middle" font-size="15" fill="#143d3a">${['1st/8th','2nd/7th','3rd/6th','4th/5th'][cat]}</text>`;});
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 ${options.roots?346:290}" role="img" aria-label="${esc(label)}">${out}</svg>`;
 }
 function setStatus(card,ok,text){card.classList.toggle('correct',ok);card.classList.toggle('incorrect',!ok);const box=card.querySelector('.question-feedback');box.textContent=text;return ok;}
 const cards=[...document.querySelectorAll('[data-vl-question]')];
 function checkCard(card){const q=D.questions.find(q=>q.id===card.dataset.vlQuestion),fields=[...card.querySelectorAll('[data-field]')],attempted=fields.some(f=>f.value.trim()),ok=q.kind==='transfer'?T.checkTransfer(fields.map(f=>f.value),q):fields[0].value===q.answer;
  card.querySelector('[data-vl-reveal]').disabled=!attempted;fields.forEach((f,i)=>f.setAttribute('aria-invalid',String(!ok&&(q.kind!=='transfer'||!T.parse(f.value)||T.parse(f.value)?.name!==T.parse(q.answer[i])?.name||T.parse(f.value)?.midi!==T.parse(q.answer[i])?.midi))));
  return setStatus(card,ok,ok?'Correct. '+q.explanation:!attempted?'Enter or choose an answer before checking.':q.kind==='transfer'?'Try again. Match each voice’s direction, interval, and register to the model; include the chord’s accidentals.':q.group==='Root movement'?'Try again. Compare the letter names of the two roots, count the generic interval, and pair it with its inversion.':q.group==='Singability'?'Try again. Compare the range and size of the leaps with a comfortable, stepwise chorale line.':q.group==='Doubling'?'Try again. Count pitch classes across all four voices, including different octaves.':q.group==='Spacing'?'Try again. Compare each adjacent upper pair with an octave; the tenor–bass gap has more freedom.':'Try again. Follow the two named voices at the beginnings of the measures.');
 }
 cards.forEach(card=>{
  const q=D.questions.find(q=>q.id===card.dataset.vlQuestion);
  card.querySelector('[data-vl-check]').addEventListener('click',()=>checkCard(card));
  card.querySelector('[data-vl-reveal]').addEventListener('click',()=>{const b=card.querySelector('.question-solution');b.textContent=(Array.isArray(q.answer)?q.answer.join(', '):q.answer)+'. '+q.explanation;b.hidden=false;});
  card.querySelectorAll('[data-field]').forEach(f=>f.addEventListener('input',()=>{card.classList.remove('correct','incorrect');card.querySelector('.question-feedback').textContent='';card.querySelector('.question-solution').hidden=true;f.removeAttribute('aria-invalid');const preview=card.querySelector('.answer-preview');if(preview)preview.innerHTML=score([q.given,[...card.querySelectorAll('[data-field]')].map(e=>e.value)],'Given chord and your proposed target chord.');}));
 });
 document.querySelectorAll('[data-vl-check-set]').forEach(b=>b.addEventListener('click',()=>{const section=b.closest('.vl-set'),cs=[...section.querySelectorAll('[data-vl-question]')],count=cs.reduce((n,c)=>n+Number(checkCard(c)),0);section.querySelector('.set-feedback').textContent=`${count} of ${cs.length} correct.`;}));
 const form=document.getElementById('voice-workflow');if(!form)return;form.addEventListener('submit',e=>e.preventDefault());
 const w=D.workflow,stages=[1,2,3,4].map(i=>form.querySelector(`[data-stage="${i}"]`));
 const feedback=i=>stages[i-1].querySelector('.stage-feedback');
 function invalidate(from){for(let i=from;i<=4;i++){stages[i-1].disabled=true;feedback(i).replaceChildren();}form.querySelector('#final-results').replaceChildren();showDraft();}
 function rows(){return w.chords.map((c,i)=>i===0?[...w.model[0]]:[c.bass,...[1,2,3].map(v=>form.querySelector(`[data-bar="${i}"][data-voice="${v}"]`).value)]);}
 function showDraft(){
  const given=w.chords.map(c=>[c.bass,null,null,null]),romans=w.chords.map(c=>c.roman),roots=w.chords.map(c=>c.root),figures=w.chords.map(c=>c.figure);
  for(const [name,stage] of [['given',1],['harmony',2],['draft',3],['final',4]]){
   const ready=!stages[stage-1].disabled,hasHarmony=stage>1&&ready,hasMotion=stage>2&&ready;
   const notes=stage>2&&ready?rows():given;
   const options={figures,...(hasHarmony?{romans}:{}),...(hasMotion?{roots,categories:w.categories}:{})};
   const label=hasMotion?'Your SATB draft. Roman numerals above each chord; chord roots and root-movement categories below each change.':hasHarmony?'Given bass and figures with your checked Roman numerals.':'Given C-major bass and figures. Identify the harmonies before continuing.';
   form.querySelector(`[data-workflow-reference="${name}"]`).innerHTML=score(notes,label,options);
  }
  form.querySelectorAll('[data-chord-label]').forEach(h=>{const i=+h.dataset.chordLabel;h.textContent=`Chord ${i+1}`+(stages[2].disabled?'':` · ${romans[i].replace(/6/g,'⁶').replace(/7/g,'⁷')}`);});
 }
 stages[0].querySelectorAll('input,select').forEach(f=>f.addEventListener('input',()=>{invalidate(2);feedback(1).textContent='Changes made. Check this step again.';f.removeAttribute('aria-invalid');}));
 form.querySelector('[data-realize]').addEventListener('click',()=>{
  const answers=w.chords.map((_,i)=>({roman:form.querySelector(`[data-realize-bar="${i}"] select`).value,tones:form.querySelector(`[data-realize-bar="${i}"] input`).value})),r=T.realization(answers,w),keyOK=form.querySelector('#workflow-key').value===w.key,ok=keyOK&&r.every(q=>q.roman&&q.tones);
  form.querySelector('#workflow-key').setAttribute('aria-invalid',String(!keyOK));
  r.forEach((q,i)=>{const row=form.querySelector(`[data-realize-bar="${i}"]`);row.querySelector('select').setAttribute('aria-invalid',String(!q.roman));row.querySelector('input').setAttribute('aria-invalid',String(!q.tones));});
  feedback(1).textContent=ok?'Correct. The chords and their spellings are ready; continue to root movement.':'Check the marked fields. Figures are intervals above the bass, and every chord spelling must include all its distinct members.';stages[1].disabled=!ok;showDraft();
 });
 stages[1].querySelectorAll('select').forEach(f=>f.addEventListener('change',()=>{invalidate(3);feedback(2).textContent='Changes made. Check this step again.';f.removeAttribute('aria-invalid');}));
 form.querySelector('[data-roots]').addEventListener('click',()=>{const fs=[...stages[1].querySelectorAll('select')],ok=fs.every((f,i)=>f.value!==''&&+f.value===w.categories[i]);fs.forEach((f,i)=>f.setAttribute('aria-invalid',String(f.value===''||+f.value!==w.categories[i])));feedback(2).textContent=ok?'Correct. The root motions are fourth/fifth, third/sixth, fourth/fifth, and fourth/fifth. Draft the upper voices next.':'Check the marked changes. Compare chord roots, not the bass pitches of the inversions.';stages[2].disabled=!ok;showDraft();});
 stages[2].querySelectorAll('input').forEach(f=>f.addEventListener('input',()=>{invalidate(4);feedback(3).textContent='Draft changed. Check chord content again before the final checks.';f.removeAttribute('aria-invalid');showDraft();}));
 form.querySelector('[data-draft]').addEventListener('click',()=>{const r=T.harmonic(w,rows());feedback(3).textContent=r.ok?'The chord content and fixed bass are correct. This is a harmonic draft, not yet a voice-leading pass. Continue through the final checks.':r.issues.map(x=>x.message).join(' ');stages[3].disabled=!r.ok;showDraft();});
 function final(group){const r=T.finalChecks(w,rows()),issues=group==='all'?r.issues:r.issues.filter(i=>i.group===group),box=form.querySelector('#final-results');box.replaceChildren();const p=document.createElement('p');p.className=issues.length?'check-problem':'check-pass';p.textContent=issues.length?`${issues.length} issue${issues.length===1?'':'s'} to revise.`:group==='all'?'Your realization passes the harmonic, tendency-tone, independence, spacing, range, and basic leap checks implemented here. A teacher should still review melodic shape and musical judgment.':'This group of checks passes for your current draft.';box.append(p);const ul=document.createElement('ul');issues.forEach(i=>{const li=document.createElement('li');li.textContent=i.message;ul.append(li);});box.append(ul);if(group==='all'&&r.advice.length){const d=document.createElement('details'),s=document.createElement('summary'),list=document.createElement('ul');s.textContent='Suggestions about common tones';r.advice.forEach(a=>{const li=document.createElement('li');li.textContent=a;list.append(li);});d.append(s,list);box.append(d);}feedback(4).textContent=group==='all'?(r.ok?'Final checks passed. Compare with the model below, then ask a teacher for feedback.':'Revise the draft above, recheck its chord content, and run these checks again.'):'Run every group, or choose “Run all final checks,” before accepting the draft.';}
 form.querySelectorAll('[data-final]').forEach(b=>b.addEventListener('click',()=>final(b.dataset.final)));
 form.querySelector('[data-workflow-reset]').addEventListener('click',()=>{form.reset();invalidate(2);feedback(1).textContent='Workflow reset. Begin with the key and chord spellings.';form.querySelectorAll('[aria-invalid]').forEach(f=>f.removeAttribute('aria-invalid'));showDraft();});showDraft();
})();
