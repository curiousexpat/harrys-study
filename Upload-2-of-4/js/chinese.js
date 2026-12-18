/* Chinese Characters — pick the English meaning of a character (Mandarin voice) */
(function () {
  'use strict';
  const ROUNDS = 25;

  function render(level) {
    const screen = hsScreen();
    const pool = CHINESE_LEVELS[level];
    const used = new Set();
    let q = null, score = 0, round = 0;

    function buildQuestion() {
      const target = pool[Math.floor(Math.random() * pool.length)];
      // distractors: same level preferred (meanings), plus other levels
      const same = hsPick(pool.filter(c => c.c !== target.c), 3);
      let choices = same;
      if (same.length < 3) {
        const all = [].concat(...Object.values(CHINESE_LEVELS)).filter(c => c.c !== target.c && !same.includes(c));
        choices = [...same, ...hsPick(all, 3 - same.length)];
      }
      return { target, choices: hsShuffle([target, ...choices]) };
    }

    function nextQuestion() {
      if (round >= ROUNDS) return endRound();
      let tries = 0;
      do { q = buildQuestion(); tries++; } while (used.has(q.target.c) && tries < 40);
      used.add(q.target.c);
      round++;
      draw();
    }

    function draw() {
      let firstTry = true;
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">🀄</span>Chinese</div>` +
        `<div class="progress-pill">Question ${round} / ${ROUNDS}</div></div>` +
        `<div class="card q-area">` +
        `<div class="center"><button class="hear-btn" id="hear-char"><span class="sp-emoji">🔊</span>Hear it in Mandarin</button></div>` +
        `<div class="big-picture ch-char">${q.target.c}</div>` +
        `<div class="pinyin-tag">${q.target.p}</div>` +
        `<div class="prompt-text">What does this character mean?</div>` +
        `<div class="choices">` +
        q.choices.map((c, i) => `<button class="choice" data-i="${i}">${c.e}</button>`).join('') +
        `</div><div class="result-banner" id="rb"></div><button class="next-btn" id="next-q" style="display:none">Next</button></div>`;
      const say = () => hsSay(q.target.c, { zh: true });
      document.getElementById('hear-char').addEventListener('click', say);
      say();
      screen.querySelectorAll('.choice').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          if (btn.disabled) return;
          const c = q.choices[parseInt(btn.dataset.i, 10)];
          const rb = document.getElementById('rb');
          if (c.c === q.target.c) {
            btn.classList.add('correct');
            rb.className = 'result-banner show ok';
            rb.textContent = `Correct! ${q.target.c} (${q.target.p}) means \u201C${q.target.e}\u201D. ${firstTry ? '\u2B50' : 'No star this time.'}`;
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
        `<h2>Chinese champion!</h2><div class="end-stars">Round complete \u2014 ${score} star${score === 1 ? '' : 's'} won!</div>` +
        `<div class="end-actions"><button class="again-btn" id="play-again">Play again</button>` +
        `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`;
      document.getElementById('play-again').addEventListener('click', () => render(level));
      document.getElementById('back-home').addEventListener('click', hsHome);
    }

    nextQuestion();
  }

  window.hsRegister('chinese', { icon: '🀄', title: 'Chinese Characters' }, () => {
    hsLevelSelect('Chinese Characters', '🀄', 7, {
      1: 'Numbers & basics', 2: 'Colours & family', 3: 'Places & things', 4: 'Actions', 5: 'Nature & animals', 6: 'Feelings & ideas', 7: 'Advanced'
    }, render);
  });
})();
