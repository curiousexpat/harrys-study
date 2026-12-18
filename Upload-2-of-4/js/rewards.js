/* Rewards Corner — star total, milestones, and per-game star history */
(function () {
  'use strict';
  const MILESTONES = [
    { n: 10, icon: '🌟', label: 'Star Starter' },
    { n: 25, icon: '⭐', label: 'Star Collector' },
    { n: 50, icon: '💫', label: 'Star Ranger' },
    { n: 100, icon: '🏅', label: 'Century Star' },
    { n: 200, icon: '🏆', label: 'Star Champion' },
    { n: 350, icon: '👑', label: 'Star Royalty' },
    { n: 500, icon: '🚀', label: 'Star Legend' }
  ];

  function load(k, d) { try { const v = window['local' + 'Storage'].getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }

  window.hsRegister('rewards', { icon: '⭐', title: 'Rewards Corner' }, function (screen) {
    const stars = HS.stars;
    const next = MILESTONES.find(m => stars < m.n);
    const reached = MILESTONES.filter(m => stars >= m.n);
    let html =
      `<div class="game-head"><div class="game-title"><span class="gt-emoji">⭐</span>Rewards Corner</div>` +
      `<div class="progress-pill">${stars} stars earned</div></div>` +
      `<div class="card end-card">` +
      `<div class="end-emoji">🎉</div>` +
      `<h2>${stars} Star${stars === 1 ? '' : 's'}!</h2>` +
      `<div class="end-stars">A first-time correct answer wins a star. Keep practising!</div>`;
    if (next) {
      html += `<div class="prompt-text">Next reward: <b>${next.icon} ${next.label}</b> at ${next.n} stars (${next.n - stars} to go)</div>`;
      const pct = Math.min(100, Math.round(stars / next.n * 100));
      html += `<div style="max-width:420px;margin:10px auto;height:22px;background:#F0EAD9;border-radius:999px;overflow:hidden;border:2px solid #E5DCC9">` +
        `<div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#FFC93C,#FF8A3D)"></div></div>`;
    } else {
      html += `<div class="prompt-text">You have reached every reward. Amazing!</div>`;
    }
    if (reached.length) {
      html += `<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:14px">` +
        reached.map(m => `<span class="flow-count">${m.icon} ${m.label}</span>`).join('') + `</div>`;
    }
    html += `<div class="end-actions" style="margin-top:18px"><button class="next-btn" id="back-home">Back to games 🏠</button></div></div>`;
    screen.innerHTML = html;
    document.getElementById('back-home').addEventListener('click', hsHome);
  });
})();
