'use strict';
(() => {
  const root = document.getElementById('chorale-practice');
  const data = globalThis.CHORALE_INTERVALS;
  const theory = globalThis.IntervalTheory;
  const summary = document.getElementById('chorale-feedback');
  const groups = [...root.querySelectorAll('[data-chorale-row]')];
  function check(group) {
    let correct = 0;
    const review = [];
    const inputs = [...group.querySelectorAll('[data-chorale-answer]')];
    for (const input of inputs) {
      const question = data.questions[Number(input.dataset.choraleAnswer) - 1];
      const ok = theory.matchInterval(input.value, question.interval);
      input.classList.toggle('is-correct', ok);
      input.classList.toggle('is-incorrect', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      if (ok) correct++;
      else review.push(question.number);
    }
    group.querySelector('.chorale-feedback').textContent = `${correct} of ${inputs.length} correct.` + (review.length ? ` Review intervals ${review.join(', ')}. Count letter names and half steps, including flats and naturals.` : ' All intervals on this staff are correct.');
    return correct;
  }
  root.querySelectorAll('[data-chorale-check]').forEach(button => {
    button.addEventListener('click', () => {
      summary.textContent = '';
      if (button.dataset.choraleCheck === 'all') {
        const correct = groups.reduce((total, group) => total + check(group), 0);
        summary.textContent = `${correct} of 34 correct.` + (correct === 34 ? ' You have identified every interval in the written flute line.' : ' Review the marked intervals and try again.');
      } else check(root.querySelector(`[data-chorale-row="${button.dataset.choraleCheck}"]`));
    });
  });
  root.querySelectorAll('[data-chorale-answer]').forEach(input => {
    input.addEventListener('input', () => {
      input.classList.remove('is-correct', 'is-incorrect');
      input.removeAttribute('aria-invalid');
      input.closest('[data-chorale-row]').querySelector('.chorale-feedback').textContent = '';
      summary.textContent = '';
    });
  });
  root.querySelector('[data-chorale-reset]').addEventListener('click', () => {
    root.querySelectorAll('[data-chorale-answer]').forEach(input => {
      input.value = '';
      input.classList.remove('is-correct', 'is-incorrect');
      input.removeAttribute('aria-invalid');
    });
    groups.forEach(group => { group.querySelector('.chorale-feedback').textContent = ''; });
    summary.textContent = '';
  });
})();
