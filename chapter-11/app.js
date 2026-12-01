'use strict';
(() => {
  const players = [...document.querySelectorAll('.listening-card audio, .listening-card video')];
  for (const audio of players) {
    const card = audio.closest('.listening-card');
    card.querySelector('[data-speed]').addEventListener('change', event => {
      audio.playbackRate = Number(event.target.value);
    });
    card.querySelector('[data-loop]').addEventListener('change', event => {
      audio.loop = event.target.checked;
    });
    audio.addEventListener('play', () => {
      players.forEach(other => { if (other !== audio) other.pause(); });
    });
    audio.addEventListener('error', () => {
      if (card.querySelector('.audio-error')) return;
      const message = document.createElement('p');
      message.className = 'audio-error';
      message.setAttribute('role', 'status');
      message.textContent = 'The recording could not load. Try the download or source link.';
      audio.after(message);
    });
    card.querySelectorAll('[data-seek]').forEach(button => {
      button.addEventListener('click', () => {
        audio.currentTime = Number(button.dataset.seek);
        audio.play().catch(() => {
          audio.focus();
        });
      });
    });
  }
  const dialog = document.querySelector('#image-dialog');
  let opener;
  document.querySelectorAll('[data-image]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      const image = dialog.querySelector('img');
      image.src = button.dataset.image;
      image.alt = button.dataset.alt;
      dialog.showModal();
      document.body.classList.add('dialog-open');
    });
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    opener?.focus();
  });
})();
