/* Words — hear + see the picture, pick the right word from 4 choices */
(function () {
  'use strict';
  const ROUNDS = 25;

  function buildQuestion(pool, allWords) {
    const target = pool[Math.floor(Math.random() * pool.length)];
    // distractors: other words, same level first, then any
    const others = hsShuffle(pool.filter(w => w.w !== target.w)).slice(0, 3);
    let extra = [];
    if (others.length < 3) {
      extra = hsPick(allWords.filter(w => w.w !== target.w && !others.includes(w)), 3 - others.length);
    }
    const choices = hsShuffle([target, ...others, ...extra]);
    return { target, choices };
  }

  function render(level) {
    const screen = hsScreen();
    const pool = WORD_LEVELS[level];
    const used = new Set();
    let q = null, score = 0, round = 0;

    function nextQuestion() {
      if (round >= ROUNDS) return endRound();
      let tries = 0;
      do {
        q = buildQuestion(pool, WORD_POOL);
        tries++;
      } while (used.has(q.target.w) && tries < 40);
      used.add(q.target.w);
      round++;
      draw();
    }

    function draw() {
      let firstTry = true, answered = false;
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">🔤</span>Words</div>` +
        `<div class="progress-pill">Question ${round} / ${ROUNDS}</div></div>` +
        `<div class="card q-area">` +
        `<div class="center"><button class="hear-btn" id="hear-word"><span class="sp-emoji">🔊</span>Play the word</button></div>` +
        `<div class="big-picture">${q.target.e}</div>` +
        `<div class="choices">` +
        q.choices.map((c, i) => `<button class="choice" data-i="${i}">${c.w}</button>`).join('') +
        `</div><div class="result-banner" id="rb"></div><button class="next-btn" id="next-q" style="display:none">Next</button></div>`;
      document.getElementById('hear-word').addEventListener('click', () => hsSay(q.target.w, { rate: 0.8 }));
      hsSay(q.target.w, { rate: 0.8 });
      screen.querySelectorAll('.choice').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          if (btn.disabled || answered) return;
          const chosen = q.choices[parseInt(btn.dataset.i, 10)];
          const correct = chosen.w === q.target.w;
          const rb = document.getElementById('rb');
          if (correct) {
            btn.classList.add('correct');
            rb.className = 'result-banner show ok';
            answered = true;
            rb.textContent = firstTry ? 'Well done! \u2B50' : 'Well done! Keep practising. No star this time.';
            if (firstTry) { score++; HS.addStars(1, ev.clientX, ev.clientY); }
            hsAudio.playCorrect(); hsAudio.playClap();
          } else {
            firstTry = false;
            btn.classList.add('wrong');
            rb.className = 'result-banner show no';
            rb.textContent = 'Try again \u2014 listen once more!';
            hsAudio.playWrong();
            // reveal the right answer gently
            screen.querySelectorAll('.choice').forEach(b2 => {
              if (q.choices[parseInt(b2.dataset.i, 10)].w === q.target.w) b2.classList.add('correct');
            });
            btn.disabled = true;
            setTimeout(() => { if (!answered) rb.classList.remove('show'); }, 1400);
            return;
          }
          screen.querySelectorAll('.choice').forEach(b2 => b2.disabled = true);
          const nb = document.getElementById('next-q');
          nb.style.display = 'block';
          nb.focus();
        });
      });
      document.getElementById('next-q').addEventListener('click', nextQuestion);
    }

    function endRound() {
      hsConfetti(); hsAudio.playWin();
      screen.innerHTML = `<div class="card end-card"><div class="end-emoji">🎉</div>` +
        `<h2>Great job!</h2><div class="end-stars">${score} first-time correct answer${score === 1 ? '' : 's'} \u2014 ${score} star${score === 1 ? '' : 's'} won!</div>` +
        `<div class="end-actions"><button class="again-btn" id="play-again">Play again</button>` +
        `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`;
      document.getElementById('play-again').addEventListener('click', () => render(level));
      document.getElementById('back-home').addEventListener('click', hsHome);
    }

    nextQuestion();
  }

  window.hsRegister('words', { icon: '🔤', title: 'Words' }, (screen) => {
    hsLevelSelect('Words', '🔤', 5, {
      1: '5-letter words', 2: '6-letter words', 3: '7-letter words', 4: '8-letter words', 5: 'Long words'
    }, render);
  });
})();
