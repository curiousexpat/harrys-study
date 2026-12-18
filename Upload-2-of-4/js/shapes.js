/* Shapes — identify shapes from pictures, multiple choice */
(function () {
  'use strict';
  const ROUNDS = 25;

  function render(level) {
    const screen = hsScreen();
    const pool = SHAPES_LEVELS[level];
    let q = null, score = 0, round = 0;

    function nextQuestion() {
      if (round >= ROUNDS) return endRound();
      q = pool[Math.floor(Math.random() * pool.length)];
      round++;
      draw();
    }

    function draw() {
      let firstTry = true;
      const shapesSvg = q.shapes.map(id =>
        `<svg viewBox="0 0 100 100" style="width:clamp(70px,16vw,120px);height:clamp(70px,16vw,120px)">${SHAPE_DRAW[id]}</svg>`
      ).join('');
      const prompt = q.count || 'What shape is this?';
      const multi = q.shapes.length > 1 && !q.count;
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">🔷</span>Shapes</div>` +
        `<div class="progress-pill">Question ${round} / ${ROUNDS}</div></div>` +
        `<div class="card q-area">` +
        `<div class="prompt-text">${prompt}</div>` +
        `<div class="center" style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;padding:8px 0">${shapesSvg}</div>` +
        `<div class="choices">` +
        q.options.map((o, i) => `<button class="choice" data-i="${i}">${o}</button>`).join('') +
        `</div><div class="result-banner" id="rb"></div><button class="next-btn" id="next-q" style="display:none">Next</button></div>`;
      screen.querySelectorAll('.choice').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          if (btn.disabled) return;
          const val = q.options[parseInt(btn.dataset.i, 10)];
          const rb = document.getElementById('rb');
          if (val === q.answer) {
            btn.classList.add('correct');
            rb.className = 'result-banner show ok';
            rb.textContent = firstTry ? 'Correct! \u2B50' : 'Correct! No star this time.';
            if (firstTry) { score++; HS.addStars(1, ev.clientX, ev.clientY); }
            hsAudio.playCorrect(); hsAudio.playClap();
            screen.querySelectorAll('.choice').forEach(b2 => b2.disabled = true);
            document.getElementById('next-q').style.display = 'block';
          } else {
            firstTry = false;
            btn.classList.add('wrong');
            rb.className = 'result-banner show no';
            rb.textContent = 'Try again!';
            hsAudio.playWrong();
            setTimeout(() => { rb.classList.remove('show'); btn.classList.remove('wrong'); }, 1100);
          }
        });
      });
      document.getElementById('next-q').addEventListener('click', nextQuestion);
    }

    function endRound() {
      hsConfetti(); hsAudio.playWin();
      screen.innerHTML = `<div class="card end-card"><div class="end-emoji">🎉</div>` +
        `<h2>Shape master!</h2><div class="end-stars">Round complete \u2014 ${score} star${score === 1 ? '' : 's'} won!</div>` +
        `<div class="end-actions"><button class="again-btn" id="play-again">Play again</button>` +
        `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`;
      document.getElementById('play-again').addEventListener('click', () => render(level));
      document.getElementById('back-home').addEventListener('click', hsHome);
    }

    nextQuestion();
  }

  window.hsRegister('shapes', { icon: '🔷', title: 'Shapes' }, () => {
    hsLevelSelect('Shapes', '🔷', 5, {
      1: 'Basic shapes', 2: 'More shapes', 3: '3D & unusual', 4: 'Shape pairs', 5: 'Count the shapes'
    }, render);
  });
})();
