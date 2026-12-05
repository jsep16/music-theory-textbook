'use strict';
(()=>{
 const T=ScaleTheory,D=SCALE_DATA,$=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
 function answer(card){return card.dataset.kind==='identify'?{type:$('select',card).value}:Object.fromEntries($$('input[data-direction]',card).map(e=>[e.dataset.direction,e.value]));}
 function clear(card){card.classList.remove('correct','incorrect');$('.question-feedback',card).textContent='';$('.solution',card).hidden=true;$('[data-reveal]',card).disabled=true;$$('input,select',card).forEach(e=>e.removeAttribute('aria-invalid'));const summary=$('#'+card.dataset.kind+'-feedback');if(summary)summary.textContent='';}
 function preview(card){const q=D[card.dataset.kind][+card.dataset.question];$$('[data-preview]',card).forEach(m=>{const d=m.dataset.preview;m.innerHTML=T.svg($('[data-direction="'+d+'"]',card).value,q.root,d==='descending',D.treble);});}
 function check(card){
  const kind=card.dataset.kind,q=D[kind][+card.dataset.question],a=answer(card),r=T.check(q,a,kind);card.classList.toggle('correct',r.ok);card.classList.toggle('incorrect',!r.ok);$('[data-reveal]',card).disabled=!r.attempted;
  $$('input,select',card).forEach(e=>e.setAttribute('aria-invalid',String(kind==='identify'?!r.ok:!r.directions[e.dataset.direction].ok)));
  let message=r.ok?'Correct.':!r.attempted?'Enter an answer before checking.':kind==='identify'?'Try again. Compare the half-step pattern and the ascending and descending forms.':Object.entries(r.directions).filter(([,v])=>!v.ok).map(([d,v])=>d[0].toUpperCase()+d.slice(1)+': '+(v.count!==v.expectedCount?'enter '+v.expectedCount+' notes, including both tonics.':'check the spelling'+(v.bad.length>1?'s':'')+' at position'+(v.bad.length>1?'s ':' ')+v.bad.join(', ')+'.')).join(' ');
  if(r.ok&&kind!=='identify')message+=' The note names and accidentals match.';
  if(r.ok&&kind==='identify')message+=' '+q.type+(q.type==='Major'?' / Ionian':q.type==='Natural minor'?' / Aeolian':'')+'.';
  $('.question-feedback',card).textContent=message;return r.ok;
 }
 const cards=$$('.scale-question');cards.forEach(card=>{
  $$('input,select',card).forEach(e=>e.addEventListener(e.tagName==='SELECT'?'change':'input',()=>{clear(card);preview(card);}));
  $('[data-check]',card).addEventListener('click',()=>check(card));
  $('[data-reveal]',card).addEventListener('click',()=>{const kind=card.dataset.kind,q=D[kind][+card.dataset.question],box=$('.solution',card);box.replaceChildren();
   if(kind==='identify'){box.textContent=q.type+(q.type==='Major'?' / Ionian':q.type==='Natural minor'?' / Aeolian':'');}
   else for(const d of (kind==='inline'?['ascending']:['ascending','descending'])){const p=document.createElement('p');p.textContent=d[0].toUpperCase()+d.slice(1)+': '+q[d].map(n=>n.slice(0,-1).replace(/b/g,'♭').replace(/#/g,'♯')).join(' · ');const staff=document.createElement('div');staff.innerHTML=T.svg(q[d].join(' '),q.root,d==='descending',D.treble);box.append(p,staff);}
   box.hidden=false;
  });preview(card);
 });
 $$('[data-check-all]').forEach(b=>b.addEventListener('click',()=>{const kind=b.dataset.checkAll,group=cards.filter(c=>c.dataset.kind===kind),n=group.reduce((s,c)=>s+Number(check(c)),0);$('#'+kind+'-feedback').textContent=n+' of '+group.length+' correct.'+(n===group.length?' You completed this set.':'');}));
 $$('[data-reset]').forEach(b=>b.addEventListener('click',()=>cards.filter(c=>c.dataset.kind===b.dataset.reset).forEach(c=>{$$('input,select',c).forEach(e=>e.value='');clear(c);preview(c);}))); 
 const players=$$('audio');players.forEach(p=>{p.addEventListener('play',()=>{players.filter(a=>a!==p).forEach(a=>a.pause());p.closest('.listening-card').querySelector('.audio-feedback').textContent='';});p.addEventListener('error',()=>p.closest('.listening-card').querySelector('.audio-feedback').textContent='This recording could not load. Use its download link to listen.');});
 $$('[data-replay-audio]').forEach(b=>b.addEventListener('click',()=>{const p=document.getElementById(b.dataset.replayAudio);p.currentTime=0;p.play().catch(()=>p.closest('.listening-card').querySelector('.audio-feedback').textContent='Use the audio player or download link to hear this example.');}));
 const dialog=$('#image-dialog');let opener;$$('[data-image]').forEach(b=>b.addEventListener('click',()=>{opener=b;$('img',dialog).src=b.dataset.image;$('img',dialog).alt=b.dataset.alt;dialog.showModal();document.body.classList.add('dialog-open');}));$('.dialog-close',dialog).addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');opener?.focus();});
})();
