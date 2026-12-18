/* Maths — addition, subtraction, multiplication, division; MC on L1-3, free entry on L4-5 */
(function () {
  'use strict';
  const ROUNDS = 25;

  function render(level) {
    const screen = hsScreen();
    const pool = MATHS_LEVELS[level];
    const used = new Set();
    let q = null, score = 0, round = 0;

    function nextQuestion() {
      if (round >= ROUNDS) return endRound();
      let tries = 0;
      do { q = pool[Math.floor(Math.random() * pool.length)]; tries++; } while (used.has(q.q) && tries < 40);
      used.add(q.q);
      round++;
      draw();
    }

    function draw() {
      const mc = level <= 3;
      let firstTry = true, answered = false;
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">➕</span>Maths</div>` +
        `<div class="progress-pill">Question ${round} / ${ROUNDS}</div></div>` +
        `<div class="card q-area">` +
        `<div class="maths-expr">${q.q} <span class="eq">=</span> ?</div>` +
        (mc
          ? `<div class="choices">` + q.o.map((o, i) => `<button class="choice" data-i="${i}">${o}</button>`).join('') + `</div>`
          : `<input class="answer-input" id="ans-input" type="text" inputmode="numeric" autocomplete="off" placeholder="?">` +
            `<div class="num-row">` +
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="num-key" data-n="${n}">${n}</button>`).join('') +
            `<button class="num-key wide" data-n="back">⌫</button></div>` +
            `<div class="num-row"><button class="num-key wide" id="check-ans" style="background:linear-gradient(135deg,var(--teal),var(--teal-deep));color:#fff">Check ✔</button></div>`) +
        `<div class="num-row"><button class="hint-btn" id="reveal-maths">Reveal</button></div>` +
        `<div class="result-banner" id="rb" aria-live="polite"></div><button class="next-btn" id="next-q" style="display:none">Next</button></div>`;

      let lastX, lastY;
      screen.querySelector('.q-area').addEventListener('pointerdown', (e) => { lastX = e.clientX; lastY = e.clientY; });

      function finish() {
        answered = true;
        screen.querySelectorAll('.choice, .num-key, #ans-input, #reveal-maths').forEach(el => el.disabled = true);
        document.getElementById('next-q').style.display = 'block';
      }

      function correct() {
        if (answered) return;
        if (firstTry) { score++; HS.addStars(1, lastX, lastY); }
        const rb = document.getElementById('rb');
        rb.className = 'result-banner show ok';
        rb.textContent = firstTry ? 'Brilliant! \u2B50' : 'Correct! No star this time.';
        hsAudio.playCorrect(); hsAudio.playClap();
        finish();
      }
      function wrong(el) {
        firstTry = false;
        const rb = document.getElementById('rb');
        rb.className = 'result-banner show no';
        rb.textContent = 'Oops! Try again.';
        hsAudio.playWrong();
        if (el) { el.classList.add('wrong'); setTimeout(() => el.classList.remove('wrong'), 600); }
      }

      if (mc) {
        screen.querySelectorAll('.choice').forEach(btn => {
          btn.addEventListener('click', (ev) => {
            if (btn.disabled) return;
            const val = q.o[parseInt(btn.dataset.i, 10)];
            if (val === q.a) { btn.classList.add('correct'); correct(); }
            else wrong(btn);
          });
        });
      } else {
        const input = document.getElementById('ans-input');
        input.focus();
        screen.querySelectorAll('.num-key[data-n]').forEach(k => {
          k.addEventListener('click', () => {
            const n = k.dataset.n;
            if (n === 'back') input.value = input.value.slice(0, -1);
            else if (/^\d$/.test(n)) input.value += n;
            hsAudio.playClick();
          });
        });
        function check() {
          if (answered) return;
          if (input.value.trim() === '') return;
          if (/^\d+$/.test(input.value.trim()) && Number(input.value.trim()) === q.a) correct();
          else {
            wrong(input);
            input.value = '';
            input.classList.add('spot-shake');
            setTimeout(() => input.classList.remove('spot-shake'), 400);
            input.focus();
          }
        }
        document.getElementById('check-ans').addEventListener('click', check);
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      }
      document.getElementById('reveal-maths').addEventListener('click', () => {
        if (answered) return;
        firstTry = false;
        const rb = document.getElementById('rb');
        rb.className = 'result-banner show';
        rb.textContent = `The answer is ${q.a}. No stars awarded.`;
        if (mc) {
          screen.querySelectorAll('.choice').forEach(b => {
            if (q.o[Number(b.dataset.i)] === q.a) b.classList.add('correct');
          });
        } else document.getElementById('ans-input').value = String(q.a);
        finish();
      });
      document.getElementById('next-q').addEventListener('click', nextQuestion);
    }

    function endRound() {
      hsConfetti(); hsAudio.playWin();
      screen.innerHTML = `<div class="card end-card"><div class="end-emoji">🎉</div>` +
        `<h2>Maths whiz!</h2><div class="end-stars">Round complete \u2014 ${score} star${score === 1 ? '' : 's'} won!</div>` +
        `<div class="end-actions"><button class="again-btn" id="play-again">Play again</button>` +
        `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`;
      document.getElementById('play-again').addEventListener('click', () => render(level));
      document.getElementById('back-home').addEventListener('click', hsHome);
    }

    nextQuestion();
  }

  window.hsRegister('maths', { icon: '➕', title: 'Maths' }, () => {
    hsLevelSelect('Maths', '➕', 5, {
      1: 'Easy sums', 2: 'Bigger sums', 3: 'Times tables', 4: 'Mixed chains', 5: 'Hard chains'
    }, render);
  });
})();
