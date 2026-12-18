/* Spot the Difference — find the changes between two pictures */
(function () {
  'use strict';
  const SCENES_PER_LEVEL = 5;

  function render(level) {
    const screen = hsScreen();
    const keys = SCENE_PLAN[level];
    let sceneIndex = 0;
    let scene, found, revealed, firstTry;

    function loadScene() {
      scene = buildScene(keys[sceneIndex], level, sceneIndex);
      found = new Set();
      revealed = false;
      firstTry = true;
      draw();
    }

    function draw() {
      const total = scene.diffs.length;
      const circles = (revealed ? scene.diffs.map(d => d.i) : [...found]).map(i => {
        const it = scene.items[i];
        return { x: it.x + it.w / 2, y: it.y + it.h / 2, r: Math.max(34, Math.max(it.w, it.h) * 0.75) };
      });
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">🔍</span>Spot the Difference</div>` +
        `<div class="progress-pill">Differences found: ${found.size} / ${total}</div></div>` +
        `<div class="card">` +
        `<div class="prompt-text">${scene.setting.label} \u2014 find <b>${total}</b> difference${total > 1 ? 's' : ''}! Tap them on either picture.</div>` +
        `<div class="spot-wrap">` +
        `<div class="spot-panel" id="panel-left">${sceneSVG(scene, false, circles)}</div>` +
        `<div class="spot-panel" id="panel-right">${sceneSVG(scene, true, circles)}</div>` +
        `</div>` +
        `<div class="result-banner${revealed ? ' show' : ''}" id="rb" aria-live="polite">${revealed ? 'All differences revealed. No stars awarded for revealing.' : ''}</div>` +
        `<div class="end-actions" style="margin-top:14px"><button class="hint-btn" id="reveal-scene" ${revealed || found.size >= total ? 'disabled' : ''}>Reveal</button><button class="next-btn" id="next-scene" style="display:${revealed || found.size >= total ? 'inline-block' : 'none'}">Next picture →</button></div>` +
        `</div>`;

      [document.getElementById('panel-left'), document.getElementById('panel-right')].forEach(panel => {
        panel.addEventListener('click', (ev) => {
          if (revealed || found.size >= total) return;
          const svg = panel.querySelector('svg');
          const rect = svg.getBoundingClientRect();
          const cx = (ev.clientX - rect.left) / rect.width * SCENE_W;
          const cy = (ev.clientY - rect.top) / rect.height * SCENE_H;
          let hit = -1;
          scene.diffs.forEach(d => {
            if (found.has(d.i)) return;
            const it = scene.items[d.i];
            const dx = cx - (it.x + it.w / 2), dy = cy - (it.y + it.h / 2);
            if (Math.hypot(dx, dy) < Math.max(40, Math.max(it.w, it.h) * 0.85)) hit = d.i;
          });
          if (hit !== -1) {
            found.add(hit);
            if (firstTry) HS.addStars(1, ev.clientX, ev.clientY);
            hsAudio.playCorrect(); hsAudio.playClap();
            const rb = document.getElementById('rb');
            rb.className = 'result-banner show ok';
            rb.textContent = `Found one! \u2B50 ${found.size} of ${total}`;
            if (found.size >= total) {
              rb.textContent = `All found! \u2B50\u2B50\u2B50`;
              hsConfetti(); hsAudio.playWin();
              document.getElementById('next-scene').style.display = 'inline-block';
            }
            draw();
          } else {
            firstTry = false;
            panel.classList.add('spot-shake');
            hsAudio.playWrong();
            setTimeout(() => panel.classList.remove('spot-shake'), 380);
          }
        });
      });
      document.getElementById('reveal-scene').addEventListener('click', () => {
        revealed = true;
        firstTry = false;
        draw();
      });
      document.getElementById('next-scene').addEventListener('click', () => {
        hsAudio.playClick();
        sceneIndex = (sceneIndex + 1) % SCENES_PER_LEVEL;
        loadScene();
      });
      if (found.size >= total) document.getElementById('next-scene').style.display = 'inline-block';
    }

    loadScene();
  }

  window.hsRegister('spotdiff', { icon: '🔍', title: 'Spot the Difference' }, () => {
    hsLevelSelect('Spot the Difference', '🔍', 5, {
      1: '1 difference', 2: '2 differences', 3: '3 differences', 4: '4 differences', 5: '5 differences'
    }, render);
  });
})();
