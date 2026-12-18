'use strict';
(() => {
  const players = [...document.querySelectorAll('audio')];
  function feedback(player, message) {
    player.closest('.listening-card').querySelector('.audio-feedback').textContent = message;
  }
  for (const player of players) {
    player.addEventListener('play', () => {
      players.forEach(other => { if (other !== player) other.pause(); });
      feedback(player, '');
    });
    player.addEventListener('error', () => feedback(player, 'The recording could not load. Try the download link below the player.'));
  }
  document.querySelectorAll('[data-replay]').forEach(button => {
    button.addEventListener('click', () => {
      const player = document.getElementById(button.dataset.replay);
      player.currentTime = 0;
      player.play().catch(() => feedback(player, 'Use the audio player or download link to start the recording.'));
    });
  });
  const dialog = document.getElementById('image-dialog');
  const image = dialog.querySelector('img');
  let returnTo;
  document.querySelectorAll('[data-image]').forEach(button => {
    button.addEventListener('click', () => {
      returnTo = button;
      image.src = button.dataset.image;
      image.alt = button.querySelector('img').alt;
      dialog.showModal();
      document.body.classList.add('dialog-open');
    });
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    returnTo?.focus();
  });
})();
