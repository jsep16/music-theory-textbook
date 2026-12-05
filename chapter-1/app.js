'use strict';
(() => {
  const players=[...document.querySelectorAll('audio')];
  for(const player of players){
    player.addEventListener('play',()=>players.forEach(other=>{if(other!==player)other.pause();}));
    player.addEventListener('error',()=>{player.closest('.listening-card').querySelector('.audio-feedback').textContent='The recording could not load. Try the download link below the player.';});
  }
  document.querySelectorAll('[data-replay-audio]').forEach(button=>button.addEventListener('click',()=>{const p=document.getElementById(button.dataset.replayAudio);p.currentTime=0;p.play().catch(()=>{p.closest('.listening-card').querySelector('.audio-feedback').textContent='Use the audio player or download link to start the recording.';});}));
  const cards=[...document.querySelectorAll('.dimension-question')],summary=document.getElementById('practice-feedback');
  function clear(card){card.classList.remove('correct','incorrect');card.querySelector('.question-feedback').textContent='';card.querySelector('select').removeAttribute('aria-invalid');summary.textContent='';}
  function check(card){const q=DIMENSION_PRACTICE[Number(card.dataset.question)],select=card.querySelector('select'),correct=select.value===q.answer;card.classList.toggle('correct',correct);card.classList.toggle('incorrect',!correct);select.setAttribute('aria-invalid',String(!correct));card.querySelector('.question-feedback').textContent=correct?'Correct. '+q.why:select.value?'Try again. '+q.why:'Choose a dimension before checking this answer.';return correct;}
  cards.forEach(card=>{card.querySelector('[data-check-one]').addEventListener('click',()=>check(card));card.querySelector('select').addEventListener('change',()=>clear(card));});
  document.getElementById('check-all').addEventListener('click',()=>{const total=cards.reduce((n,card)=>n+Number(check(card)),0);summary.textContent=`${total} of ${cards.length} correct.${total===cards.length?' You have matched all six dimensions.':''}`;});
  document.getElementById('reset-practice').addEventListener('click',()=>{cards.forEach(card=>{card.querySelector('select').value='';clear(card);});});
})();
