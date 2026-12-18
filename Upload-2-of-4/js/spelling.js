/* Spelling — type the word shown in the picture (voice supported) */
(function () {
  'use strict';
  const ROUNDS = 25;

  function render(level) {
    const screen = hsScreen();
    const pool = SPELLING_LEVELS[level];
    const used = new Set();
    let q = null, score = 0, round = 0;

    function nextQuestion() {
      if (round >= ROUNDS) return endRound();
      let tries = 0;
      do { q = pool[Math.floor(Math.random() * pool.length)]; tries++; } while (used.has(q.w) && tries < 40);
      used.add(q.w);
      round++;
      draw();
    }

    function draw() {
      let firstTry = true, answered = false;
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">✏️</span>Spelling</div>` +
        `<div class="progress-pill">Question ${round} / ${ROUNDS}</div></div>` +
        `<div class="card q-area">` +
        `<div class="center"><button class="hear-btn" id="hear-word"><span class="sp-emoji">🔊</span>Play the word</button></div>` +
        `<div class="big-picture">${q.e}</div>` +
        `<div class="prompt-text">Type the word, then press Check</div>` +
        `<input class="answer-input" id="sp-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="type here…">` +
        `<div class="num-row"><button class="num-key wide" id="check-sp">Check ✔</button></div>` +
        `<div class="result-banner" id="rb"></div><button class="next-btn" id="next-q" style="display:none">Next</button></div>`;
      const input = document.getElementById('sp-input');
      input.focus();
      document.getElementById('hear-word').addEventListener('click', () => hsSay(q.w, { rate: 0.7 }));
      hsSay(q.w, { rate: 0.7 });

      function check() {
        if (answered) return;
        const val = input.value.trim().toLowerCase();
        if (!val) return;
        const rb = document.getElementById('rb');
        if (val === q.w) {
          answered = true;
          input.disabled = true;
          document.getElementById('check-sp').disabled = true;
          rb.className = 'result-banner show ok';
          rb.textContent = firstTry ? 'Correct spelling! \u2B50' : 'Correct spelling! No star this time.';
          if (firstTry) { score++; HS.addStars(1, ev_lastX, ev_lastY); }
          hsAudio.playCorrect(); hsAudio.playClap();
          document.getElementById('next-q').style.display = 'block';
        } else {
          firstTry = false;
          rb.className = 'result-banner show no';
          rb.textContent = 'Not quite \u2014 listen again and try once more!';
          hsAudio.playWrong();
          input.classList.add('spot-shake');
          setTimeout(() => input.classList.remove('spot-shake'), 400);
          input.select();
        }
      }
      let ev_lastX, ev_lastY;
      input.addEventListener('input', (e) => { ev_lastX = e.clientX; ev_lastY = e.clientY; });
      document.getElementById('check-sp').addEventListener('click', (ev) => { ev_lastX = ev.clientX; ev_lastY = ev.clientY; check(); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      document.getElementById('next-q').addEventListener('click', nextQuestion);
    }

    function endRound() {
      hsConfetti(); hsAudio.playWin();
      screen.innerHTML = `<div class="card end-card"><div class="end-emoji">🎉</div>` +
        `<h2>Spelling star!</h2><div class="end-stars">Round complete \u2014 ${score} star${score === 1 ? '' : 's'} won!</div>` +
        `<div class="end-actions"><button class="again-btn" id="play-again">Play again</button>` +
        `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`;
      document.getElementById('play-again').addEventListener('click', () => render(level));
      document.getElementById('back-home').addEventListener('click', hsHome);
    }

    nextQuestion();
  }

  window.hsRegister('spelling', { icon: '✏️', title: 'Spelling' }, () => {
    hsLevelSelect('Spelling', '✏️', 5, {
      1: '4-letter words', 2: '5-letter words', 3: '6-letter words', 4: '7-letter words', 5: '8+ letter words'
    }, render);
  });
})();
