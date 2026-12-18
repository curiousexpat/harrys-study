/* Harry's Study — core: state, stars, audio, voice, helpers */
(function () {
  'use strict';

  // ---------- persistent state (graceful fallback in sandboxed iframes) ----------
  const mem = { stars: 0 };
  let storeOK = true;
  let store = null;
  try {
    store = window['local' + 'Storage'];
    store.setItem('__hs_test', '1');
    store.removeItem('__hs_test');
  } catch (e) { storeOK = false; }

  function load(k, d) {
    try {
      const v = storeOK ? store.getItem(k) : mem[k];
      return v === null || v === undefined ? d : JSON.parse(v);
    } catch (e) { return d; }
  }
  function save(k, v) {
    mem[k] = JSON.stringify(v);
    try { if (storeOK) store.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  const HS = {
    stars: load('hs_stars', 0),
    addStars(n, x, y) { this.stars += n; save('hs_stars', this.stars); syncStarUI(); flyStar(n, x, y); },
    resetStars() { this.stars = 0; save('hs_stars', 0); syncStarUI(); }
  };
  window.HS = HS;

  function syncStarUI() {
    const el = document.getElementById('star-total');
    if (el) el.textContent = String(HS.stars);
  }

  // ---------- star fly animation ----------
  function flyStar(n, x, y) {
    const layer = document.getElementById('star-layer');
    const chip = document.getElementById('star-chip');
    if (!layer || !chip) return;
    const rect = chip.getBoundingClientRect();
    const tx = rect.left + rect.width / 2, ty = rect.top + rect.height / 2;
    const count = Math.min(n, 6);
    for (let i = 0; i < count; i++) {
      const s = document.createElement('div');
      s.className = 'fly-star';
      s.textContent = '⭐';
      const sx = (x !== undefined ? x : window.innerWidth / 2) + (Math.random() * 80 - 40);
      const sy = (y !== undefined ? y : window.innerHeight / 2) + (Math.random() * 60 - 30);
      s.style.left = sx + 'px'; s.style.top = sy + 'px';
      s.style.transform = 'translate(-50%,-50%)';
      layer.appendChild(s);
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 0 },
        { transform: `translate(calc(-50% + ${(tx - sx) * 0.55}px), calc(-50% + ${(ty - sy) * 0.55}px)) scale(1.5) rotate(180deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${tx - sx}px), calc(-50% + ${ty - sy}px)) scale(.5) rotate(360deg)`, opacity: .9 }
      ], { duration: 900 + i * 90, easing: 'cubic-bezier(.5,-.2,.6,1)' }).onfinish = () => {
        s.remove();
        const bump = chip.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 240 });
        bump.onfinish = null;
      };
    }
  }
  window.hsFlyStar = flyStar;

  // ---------- audio (procedural, offline-safe) ----------
  let actx = null;
  function ac() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, dur, type, vol, delay) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function playCorrect() {
    tone(523, .14, 'sine', .2, 0); tone(659, .14, 'sine', .2, .09); tone(784, .22, 'sine', .22, .18);
  }
  function playWrong() { tone(196, .25, 'sawtooth', .07); tone(147, .3, 'sawtooth', .07, .1); }
  function playClick() { tone(880, .05, 'triangle', .08); }
  function playWin() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .18, 'sine', .18, i * .11));
  }
  // applause: filtered noise bursts
  function playClap() {
    const c = ac(); if (!c) return;
    const dur = 1.6, n = c.sampleRate * dur;
    const buf = c.createBuffer(1, n, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const env = Math.pow(1 - t, 2.2) * Math.min(t * 40, 1);
      data[i] = (Math.random() * 2 - 1) * env * 0.6;
    }
    const src = c.createBufferSource(); src.buffer = buf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1600; bp.Q.value = 0.8;
    const g = c.createGain(); g.gain.value = 0.9;
    src.connect(bp); bp.connect(g); g.connect(c.destination);
    src.start();
  }
  window.hsAudio = { playCorrect, playWrong, playClick, playWin, playClap, unlock: ac };

  // ---------- voice (British accent) ----------
  const voice = { gb: null, zh: null, ready: false };
  function pickVoices() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    const en = vs.filter(v => /^en(-|_)/i.test(v.lang));
    voice.gb = en.find(v => /en[-_]GB/i.test(v.lang) && /google/i.test(v.name)) ||
              en.find(v => /en[-_]GB/i.test(v.lang)) ||
              en.find(v => /british|daniel|serena|kate|sonia/i.test(v.name)) || en[0] || null;
    voice.zh = vs.find(v => /zh[-_]CN/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang)) || null;
    voice.ready = true;
  }
  if ('speechSynthesis' in window) {
    pickVoices();
    speechSynthesis.onvoiceschanged = pickVoices;
  }
  window.hsSay = function (text, opts) {
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      opts = opts || {};
      if (opts.zh) {
        u.lang = 'zh-CN';
        if (voice.zh) u.voice = voice.zh;
        u.rate = 0.75;
      } else {
        u.lang = 'en-GB';
        if (voice.gb) u.voice = voice.gb;
        u.rate = opts.rate || 0.9;
        u.pitch = 1.05;
      }
      speechSynthesis.speak(u);
    } catch (e) {}
  };

  // ---------- toast ----------
  let toastTimer = null;
  window.hsToast = function (msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
  };

  // ---------- confetti ----------
  window.hsConfetti = function () {
    const wrap = document.createElement('div');
    wrap.className = 'confetti';
    document.body.appendChild(wrap);
    const colors = ['#FF8A3D', '#2EC4B6', '#4A90D9', '#B07FD8', '#E46A9B', '#7BC950', '#FFC93C'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
      p.style.animationDelay = (Math.random() * .5) + 's';
      wrap.appendChild(p);
    }
    setTimeout(() => wrap.remove(), 4200);
  };

  // ---------- screen router ----------
  const screen = document.getElementById('screen');
  const games = {}; // name -> {icon, title, render(container)}
  window.hsRegister = function (id, meta, renderFn) { games[id] = { meta, render: renderFn }; };
  window.hsGetGame = (id) => games[id];

  function showHome() {
    window.hsAudio && window.hsAudio.unlock();
    let html = '<div class="home-hero"><h1>Harry\u2019s <span style="color:var(--orange)">Study</span></h1>' +
      '<div class="sub">Pick a game and win stars \u2B50</div></div><div class="home-grid">';
    Object.keys(games).forEach((id, i) => {
      const g = games[id];
      html += `<button class="game-tile" data-tone="${(i % 10) + 1}" data-game="${id}" aria-label="${g.meta.title}">` +
        `<span class="tile-emoji">${g.meta.icon}</span><span class="tile-name">${g.meta.title}</span></button>`;
    });
    html += '</div>';
    screen.innerHTML = html;
    document.getElementById('top-title').innerHTML = 'Harry\u2019s <span class="accent">Study</span>';
    screen.querySelectorAll('.game-tile').forEach(btn => {
      btn.addEventListener('click', () => {
        playClick();
        games[btn.dataset.game].render(screen);
        document.getElementById('top-title').textContent = games[btn.dataset.game].meta.title;
      });
    });
  }
  window.hsHome = showHome;
  window.hsScreen = () => screen;

  // ---------- shared game helpers ----------
  window.hsShuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  window.hsPick = (arr, n) => window.hsShuffle(arr).slice(0, n);

  // standard level select + round of questions UI builder
  // gameDef: {levels: [1..n], startLevel(level), subs: {1:'label'...}}
  window.hsLevelSelect = function (title, icon, maxLevel, subs, onPick) {
    let html = `<div class="game-head"><div class="game-title"><span class="gt-emoji">${icon}</span>${title}</div>` +
      `<div class="progress-pill">Choose a level</div></div><div class="level-row">`;
    for (let lv = 1; lv <= maxLevel; lv++) {
      html += `<button class="level-btn" data-lv="${lv}">Level ${lv}<span class="lv-sub">${subs[lv] || ''}</span></button>`;
    }
    html += '</div>';
    window.hsScreen().innerHTML = html;
    window.hsScreen().querySelectorAll('.level-btn').forEach(b =>
      b.addEventListener('click', () => { playClick(); onPick(parseInt(b.dataset.lv, 10)); }));
  };

  document.getElementById('home-btn').addEventListener('click', () => {
    playClick();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    showHome();
  });

  syncStarUI();
  document.addEventListener('pointerdown', () => ac(), { once: true });
})();
