/* Letters — fill in the missing letters of the pictured word */
(function () {
  'use strict';
  const ROUNDS = 25;
  const HIDE = { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3 };

  function buildQuestion(pool, level) {
    const target = pool[Math.floor(Math.random() * pool.length)];
    const word = target.w;
    const nHide = Math.min(HIDE[level], Math.max(1, word.length - 3));
    const idxs = hsShuffle(word.split('').map((_, i) => i)).slice(0, nHide).sort((a, b) => a - b);
    return { target, word, hideIdx: idxs };
  }

  function render(level) {
    const screen = hsScreen();
    const pool = WORD_LEVELS[level];
    const used = new Set();
    let q = null, score = 0, round = 0;

    function nextQuestion() {
      if (round >= ROUNDS) return endRound();
      let tries = 0;
      do { q = buildQuestion(pool, level); tries++; } while (used.has(q.word) && tries < 40);
      used.add(q.word);
      round++;
      draw();
    }

    function draw() {
      let firstTry = true;
      const missing = q.hideIdx.map(i => q.word[i]);
      const abc = 'abcdefghijklmnopqrstuvwxyz';
      const distract = hsPick(abc.split('').filter(c => !missing.includes(c)), 3);
      const choices = hsShuffle([...missing, ...distract]);
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">🧩</span>Letters</div>` +
        `<div class="progress-pill">Question ${round} / ${ROUNDS}</div></div>` +
        `<div class="card q-area">` +
        `<div class="center"><button class="hear-btn" id="hear-word"><span class="sp-emoji">🔊</span>Play the word</button></div>` +
        `<div class="big-picture">${q.target.e}</div>` +
        `<div class="big-word" id="word-display" style="letter-spacing:.15em">${masked()}</div>` +
        `<div class="prompt-text">${missing.length > 1 ? 'Fill the missing letters from left to right!' : 'Tap the missing letter!'}</div>` +
        `<div class="choices" style="grid-template-columns:repeat(auto-fit,minmax(80px,1fr))">` +
        choices.map((c, i) => `<button class="choice" data-i="${i}">${c.toUpperCase()}</button>`).join('') +
        `</div><div class="result-banner" id="rb"></div><button class="next-btn" id="next-q" style="display:none">Next</button></div>`;

      function masked() {
        return q.word.split('').map((ch, i) => q.hideIdx.includes(i) ? '_' : ch).join(' ');
      }
      document.getElementById('hear-word').addEventListener('click', () => hsSay(q.word, { rate: 0.75 }));
      hsSay(q.word, { rate: 0.75 });

      let filled = 0;
      let wrongFlash = null;
      screen.querySelectorAll('.choice').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          if (btn.disabled) return;
          const c = choices[parseInt(btn.dataset.i, 10)];
          if (c === missing[filled] && filled < missing.length) {
            filled++;
            btn.disabled = true;
            const shown = q.word.split('').map((ch, i) => {
              if (!q.hideIdx.includes(i)) return ch;
              return q.hideIdx.indexOf(i) < filled ? ch : '_';
            }).join(' ');
            document.getElementById('word-display').textContent = shown;
            hsAudio.playCorrect();
            if (filled >= missing.length) {
              if (firstTry) { score++; HS.addStars(1, ev.clientX, ev.clientY); }
              hsAudio.playClap();
              const rb = document.getElementById('rb');
              rb.className = 'result-banner show ok';
              rb.textContent = firstTry ? 'Perfect! \u2B50' : 'Word complete! No star this time.';
              screen.querySelectorAll('.choice').forEach(b2 => b2.disabled = true);
              document.getElementById('next-q').style.display = 'block';
            }
          } else {
            firstTry = false;
            btn.classList.add('wrong');
            hsAudio.playWrong();
            setTimeout(() => btn.classList.remove('wrong'), 600);
          }
        });
      });
      document.getElementById('next-q').addEventListener('click', nextQuestion);
    }

    function endRound() {
      hsConfetti(); hsAudio.playWin();
      screen.innerHTML = `<div class="card end-card"><div class="end-emoji">🎉</div>` +
        `<h2>Super letters!</h2><div class="end-stars">Round complete \u2014 ${score} star${score === 1 ? '' : 's'} won!</div>` +
        `<div class="end-actions"><button class="again-btn" id="play-again">Play again</button>` +
        `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`;
      document.getElementById('play-again').addEventListener('click', () => render(level));
      document.getElementById('back-home').addEventListener('click', hsHome);
    }

    nextQuestion();
  }

  window.hsRegister('letters', { icon: '🧩', title: 'Letters' }, () => {
    hsLevelSelect('Letters', '🧩', 5, {
      1: '1 letter missing', 2: '2 letters missing', 3: '2 letters missing', 4: '3 letters missing', 5: '3 letters missing'
    }, render);
  });
})();
