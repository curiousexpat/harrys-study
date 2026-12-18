/* Flags — pick the right national flag from 4 options */
(function () {
  'use strict';
  const ROUNDS = 25;

  function render(level) {
    const screen = hsScreen();
    const pool = FLAGS_LEVELS[level];
    const used = new Set();
    let q = null, score = 0, round = 0;

    function buildQuestion() {
      const target = pool[Math.floor(Math.random() * pool.length)];
      // distractors from any level (obscure ones for higher levels)
      const all = [].concat(...Object.values(FLAGS_LEVELS)).filter(f => f.n !== target.n);
      const distract = hsPick(all, 3);
      return { target, choices: hsShuffle([target, ...distract]) };
    }

    function nextQuestion() {
      if (round >= ROUNDS) return endRound();
      let tries = 0;
      do { q = buildQuestion(); tries++; } while (used.has(q.target.n) && tries < 40);
      used.add(q.target.n);
      round++;
      draw();
    }

    function draw() {
      let firstTry = true;
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">🚩</span>Flags</div>` +
        `<div class="progress-pill">Question ${round} / ${ROUNDS}</div></div>` +
        `<div class="card q-area">` +
        `<div class="prompt-text">Tap the flag of <b>${q.target.n}</b></div>` +
        `<div class="choices" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">` +
        q.choices.map((c, i) => `<button class="choice flag-choice" data-i="${i}"><img src="${c.f}" alt=""></button>`).join('') +
        `</div><div class="result-banner" id="rb"></div><button class="next-btn" id="next-q" style="display:none">Next</button></div>`;
      screen.querySelectorAll('.choice').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          if (btn.disabled) return;
          const c = q.choices[parseInt(btn.dataset.i, 10)];
          const rb = document.getElementById('rb');
          if (c.n === q.target.n) {
            btn.classList.add('correct');
            rb.className = 'result-banner show ok';
            rb.textContent = `Yes! That is ${q.target.n}. ${firstTry ? '\u2B50' : 'No star this time.'}`;
            if (firstTry) { score++; HS.addStars(1, ev.clientX, ev.clientY); }
            hsAudio.playCorrect(); hsAudio.playClap();
            screen.querySelectorAll('.choice').forEach(b2 => b2.disabled = true);
            document.getElementById('next-q').style.display = 'block';
          } else {
            firstTry = false;
            btn.classList.add('wrong');
            rb.className = 'result-banner show no';
            rb.textContent = 'Not that one \u2014 look again!';
            hsAudio.playWrong();
            setTimeout(() => { rb.classList.remove('show'); btn.classList.remove('wrong'); }, 1200);
          }
        });
      });
      document.getElementById('next-q').addEventListener('click', nextQuestion);
    }

    function endRound() {
      hsConfetti(); hsAudio.playWin();
      screen.innerHTML = `<div class="card end-card"><div class="end-emoji">🎉</div>` +
        `<h2>Flag expert!</h2><div class="end-stars">Round complete \u2014 ${score} star${score === 1 ? '' : 's'} won!</div>` +
        `<div class="end-actions"><button class="again-btn" id="play-again">Play again</button>` +
        `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`;
      document.getElementById('play-again').addEventListener('click', () => render(level));
      document.getElementById('back-home').addEventListener('click', hsHome);
    }

    nextQuestion();
  }

  window.hsRegister('flags', { icon: '🚩', title: 'Flags' }, () => {
    hsLevelSelect('Flags', '🚩', 5, {
      1: 'Famous countries', 2: 'Well-known', 3: 'Around the world', 4: 'Less common', 5: 'Obscure'
    }, render);
  });
})();
