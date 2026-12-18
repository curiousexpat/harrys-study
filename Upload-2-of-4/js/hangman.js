/* Hangman — topical words with clues, 15-element gallows, one-letter hint */
(function () {
  'use strict';
  // 15 elements drawn progressively as wrong guesses accumulate
  const PARTS = [
    'M2 30 L22 30',                                // 1 base
    'M4 30 L4 2',                                  // 2 post
    'M4 2 L12 2',                                  // 3 top beam
    'M4 7 L9 2',                                   // 4 support
    'M12 2 L12 8.8',                               // 5 rope
    '<circle cx="12" cy="11" r="2.2"/>',            // 6 head
    'M12 13.2 L12 20',                             // 7 body
    'M12 15 L7 17',                                // 8 left arm
    'M12 15 L17 17',                               // 9 right arm
    'M12 20 L8 25',                                // 10 left leg
    'M12 20 L16 25',                               // 11 right leg
    'M8 25 L7 28',                                 // 12 left foot
    'M16 25 L17 28',                               // 13 right foot
    '<circle cx="11.2" cy="10.6" r=".45"/><circle cx="12.8" cy="10.6" r=".45"/>', // 14 eyes
    'M11 12.4 Q12 11.5 13 12.4',                   // 15 mouth
  ];

  function render() {
    const screen = hsScreen();
    const entries = HANGMAN_WORDS;
    const q = entries[Math.floor(Math.random() * entries.length)];
    const word = q.w.toUpperCase();
    const letters = word.split('');
    const guessed = new Set();
    let wrong = 0, done = false, hintUsed = false, revealed = new Set();

    function remaining() { return letters.filter(ch => /[A-Z]/.test(ch) && !guessed.has(ch) && !revealed.has(ch)); }

    function draw() {
      const maxWrong = PARTS.length;
      const parts = PARTS.slice(0, wrong).map((p, i) =>
        p.startsWith('<circle') ? p.replace('<circle', `<circle class="hp" data-part="${i}"`) : `<path class="hp" data-part="${i}" d="${p}"/>`
      ).join('');
      const slots = letters.map(ch =>
        (/[A-Z]/.test(ch) && !guessed.has(ch) && !revealed.has(ch)) ? '<span class="hangman-slot"></span>' :
        `<span class="hangman-slot reveal">${ch}</span>`).join('');
      const abc = 'abcdefghijklmnopqrstuvwxyz'.toUpperCase();
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">🎯</span>Hangman</div>` +
        `<div class="progress-pill">Wrong guesses: ${wrong} / ${maxWrong}</div></div>` +
        `<div class="card hangman-wrap">` +
        `<div class="hangman-layout">` +
        `<svg class="hangman-svg" viewBox="0 0 24 32" style="max-width:230px">
          <g fill="none" stroke="#E85D5D" stroke-width="1.4" stroke-linecap="round" id="hparts">${parts}</g>
        </svg>` +
        `<div>` +
        `<div class="hangman-clue">💡 Clue: ${q.clue}</div>` +
        `<div style="margin:12px 0"><button class="hint-btn" id="hint-btn" ${hintUsed ? 'disabled' : ''}>✨ Show a letter (${hintUsed ? 'used' : '1 left'})</button></div>` +
        `<div class="hangman-word">${slots}</div>` +
        `</div></div>` +
        `<div class="keyboard">` +
        abc.split('').map(ch => {
          const used = guessed.has(ch);
          const inWord = letters.includes(ch);
          const cls = 'key' + (used ? (inWord ? ' hit' : ' miss') : '') + (used ? ' used' : '');
          return `<button class="${cls}" data-l="${ch}" ${used || done ? 'disabled' : ''}>${ch}</button>`;
        }).join('') +
        `</div></div>`;

      if (done) return;

      screen.querySelectorAll('.key:not(.used)').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          if (done) return;
          const ch = btn.dataset.l;
          guessed.add(ch);
          if (letters.includes(ch)) {
            hsAudio.playCorrect();
          } else {
            wrong++;
            hsAudio.playWrong();
          }
          update();
        });
      });
      const hb = document.getElementById('hint-btn');
      if (hb && !hintUsed) hb.addEventListener('click', () => {
        if (done) return;
        const avail = remaining();
        if (!avail.length) return;
        revealed.add(avail[0]);
        hintUsed = true;
        hsAudio.playClick();
        update();
      });
    }

    function update() {
      const won = remaining().length === 0;
      const lost = wrong >= PARTS.length;
      if (won) {
        done = true;
        draw();
        const stars = hintUsed ? 10 : 20;
        HS.addStars(stars);
        hsConfetti(); hsAudio.playWin(); hsAudio.playClap();
        screen.insertAdjacentHTML('beforeend',
          `<div class="card end-card" style="margin-top:14px"><div class="end-emoji">🎉</div>` +
          `<h2>You saved the day!</h2>` +
          `<div class="end-stars">${word} \u2014 you win ${stars} stars ${hintUsed ? '(hint used)' : ''}!</div>` +
          `<div class="end-actions"><button class="again-btn" id="play-again">New word</button>` +
          `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`);
        document.getElementById('play-again').addEventListener('click', render);
        document.getElementById('back-home').addEventListener('click', hsHome);
        hsSay(word.split('').join(', '));
      } else if (lost) {
        done = true;
        draw();
        letters.forEach(ch => guessed.add(ch));
        draw();
        hsAudio.playWrong();
        screen.insertAdjacentHTML('beforeend',
          `<div class="card end-card" style="margin-top:14px"><div class="end-emoji">😢</div>` +
          `<h2>Oh no!</h2><div class="end-stars">The word was <b>${word}</b>. Try another!</div>` +
          `<div class="end-actions"><button class="again-btn" id="play-again">New word</button>` +
          `<button class="next-btn" id="back-home">Home 🏠</button></div></div>`);
        document.getElementById('play-again').addEventListener('click', render);
        document.getElementById('back-home').addEventListener('click', hsHome);
      } else {
        draw();
      }
    }

    draw();
  }

  window.hsRegister('hangman', { icon: '🎯', title: 'Hangman' }, render);
})();
