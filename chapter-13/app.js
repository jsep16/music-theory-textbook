'use strict';
(() => {
  const players=[...document.querySelectorAll('audio')];
  players.forEach(p=>{
    p.addEventListener('play',()=>{players.forEach(other=>{if(other!==p)other.pause();});p.closest('.listening-card').querySelector('.audio-feedback').textContent='';});
    p.addEventListener('error',()=>p.closest('.listening-card').querySelector('.audio-feedback').textContent='This recording could not load. Try its download link.');
  });
  document.querySelectorAll('[data-replay-audio]').forEach(b=>b.addEventListener('click',()=>{const p=document.getElementById(b.dataset.replayAudio);p.currentTime=0;p.play().catch(()=>p.closest('.listening-card').querySelector('.audio-feedback').textContent='Use the audio player or download link to hear this example.');}));
  const cards=[...document.querySelectorAll('.nct-question')],summary=document.getElementById('practice-feedback');
  function read(card){return Object.fromEntries([...card.querySelectorAll('[data-field]')].map(e=>[e.dataset.field,e.value]));}
  function clear(card){card.classList.remove('correct','incorrect');card.querySelector('.question-feedback').textContent='';card.querySelector('.solution').hidden=true;card.querySelectorAll('select').forEach(e=>e.removeAttribute('aria-invalid'));summary.textContent='';}
  function check(card){
    const q=NCT_DATA.questions[+card.dataset.question],a=read(card),r=NctTheory.check(q,a),attempted=Object.values(a).some(Boolean);
    card.querySelector('[data-reveal]').disabled=!attempted;
    card.classList.toggle('correct',r.ok);card.classList.toggle('incorrect',!r.ok);
    Object.entries(r.fields).forEach(([field,ok])=>card.querySelector('[data-field="'+field+'"]').setAttribute('aria-invalid',String(!ok)));
    const labels={note:'the marked note',type:'the approach, departure, and harmonic timing',harmony:'which triad contains G, B, and D'};
    card.querySelector('.question-feedback').textContent=r.ok?'Correct. '+r.explanation:!attempted?'Choose the note and its type before checking.':'Try again. Check '+Object.keys(r.fields).filter(k=>!r.fields[k]).map(k=>labels[k]).join('; ')+'.';
    return r.ok;
  }
  cards.forEach(card=>{
    card.querySelector('[data-check]').addEventListener('click',()=>check(card));
    card.querySelector('[data-reveal]').addEventListener('click',()=>{
      const q=NCT_DATA.questions[+card.dataset.question],box=card.querySelector('.solution');
      box.replaceChildren();const strong=document.createElement('strong');strong.textContent=q.pitch+' - '+q.name+' ('+q.type+')';const p=document.createElement('p');p.textContent=q.explanation;box.append(strong,p);box.hidden=false;
    });
    card.querySelectorAll('select').forEach(e=>e.addEventListener('change',()=>clear(card)));
  });
  document.getElementById('check-all').addEventListener('click',()=>{const n=cards.reduce((total,c)=>total+Number(check(c)),0);summary.textContent=`${n} of ${cards.length} correct.${n===cards.length?' You completed this set.':''}`;});
  document.getElementById('reset-practice').addEventListener('click',()=>cards.forEach(c=>{c.querySelectorAll('select').forEach(e=>e.value='');c.querySelector('[data-reveal]').disabled=true;clear(c);}));
  const dialog=document.getElementById('image-dialog');let opener;
  document.querySelectorAll('[data-image]').forEach(b=>b.addEventListener('click',()=>{opener=b;const im=dialog.querySelector('img');im.src=b.dataset.image;im.alt=b.dataset.alt;dialog.showModal();document.body.classList.add('dialog-open');}));
  dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');opener?.focus();});
})();
