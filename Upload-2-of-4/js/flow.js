/* Free Flow: continuous mouse/touch paths, with a full-board solution per puzzle. */
(function () {
  'use strict';

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildPuzzle(level, index, attempt = 0) {
    const { size: N, colors: C } = FLOW_LEVELS[level];
    const rand = rng(level * 100003 + index * 7919 + 104729 + attempt * 15485863);
    const route = [];
    const rotate = Math.floor(rand() * 4), mirror = rand() < .5;
    // Partition a Hamiltonian walk: unlike independent shortest paths, this
    // construction guarantees that a solution fills every square.
    for (let r = 0; r < N; r++) {
      for (let j = 0; j < N; j++) {
        let x = r, y = r % 2 ? N - 1 - j : j;
        if (mirror) y = N - 1 - y;
        for (let k = 0; k < rotate; k++) [x, y] = [y, N - 1 - x];
        route.push([x, y]);
      }
    }
    // At least three cells per colour, with seeded varying segment lengths.
    const lengths = new Array(C).fill(3);
    for (let i = C * 3; i < N * N; i++) lengths[Math.floor(rand() * C)]++;
    let offset = 0;
    const solution = lengths.map(length => {
      const path = route.slice(offset, offset + length);
      offset += length;
      return path;
    });
    const endpoints = solution.map(path => [path[0], path[path.length - 1]]);
    const visible = Array.from({ length: N }, () => new Array(N).fill(-1));
    endpoints.forEach((pair, col) => pair.forEach(([r, c]) => visible[r][c] = col));
    return { N, colors: C, endpoints, visible, solution };
  }

  const puzzleCache = new Map();
  function genPuzzle(level, index) {
    if (!puzzleCache.has(level)) puzzleCache.set(level, { puzzles: [], signatures: new Set() });
    const cache = puzzleCache.get(level);
    while (cache.puzzles.length <= index) {
      const next = cache.puzzles.length;
      let p, signature, attempt = 0;
      do {
        p = buildPuzzle(level, next, attempt++);
        signature = JSON.stringify(p.endpoints);
      } while (cache.signatures.has(signature));
      cache.signatures.add(signature);
      cache.puzzles.push(p);
    }
    return cache.puzzles[index];
  }

  function render(level) {
    const screen = hsScreen();
    let index = Math.floor(Math.random() * 72), solvedCount = 0;

    function draw() {
      const p = genPuzzle(level, index), N = p.N;
      const paths = Array.from({ length: p.colors }, () => []);
      const same = (a, b) => a[0] === b[0] && a[1] === b[1];
      let drag = -1, pointer = null, lastPoint = null, solved = false;
      screen.innerHTML =
        `<div class="game-head"><div class="game-title"><span class="gt-emoji">🌈</span>Free Flow</div>` +
        `<div class="progress-pill">Puzzle ${index + 1} of 72 • Level ${level}</div></div>` +
        `<div class="card"><div id="flow-board-holder"></div>` +
        `<div class="flow-info"><span class="flow-count" id="flow-status" aria-live="polite">Slide from a dot to its matching colour. Fill every square!</span>` +
        `<span class="flow-count">Solved here: ${solvedCount}</span>` +
        `<button class="flow-new" id="new-puzzle">Next puzzle →</button></div></div>`;
      const board = document.createElement('div');
      board.className = 'flow-board';
      board.style.gridTemplateColumns = `repeat(${N},1fr)`;
      board.style.gridTemplateRows = `repeat(${N},1fr)`;
      board.setAttribute('aria-label', `${N} by ${N} colour connection board`);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const cell = document.createElement('div');
        cell.className = 'flow-cell';
        cell.dataset.r = r; cell.dataset.c = c;
        board.appendChild(cell);
      }
      document.getElementById('flow-board-holder').appendChild(board);
      const cells = [...board.children];
      const lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      lines.classList.add('flow-lines');
      lines.setAttribute('aria-hidden', 'true');
      board.appendChild(lines);

      function grid() {
        const result = p.visible.map(row => row.slice());
        paths.forEach((path, col) => path.forEach(([r, c]) => result[r][c] = col));
        return result;
      }
      function connected(col) {
        const path = paths[col], ends = p.endpoints[col];
        return path.length > 1 && ends.some(e => same(e, path[0])) &&
          ends.some(e => !same(e, path[0]) && same(e, path[path.length - 1]));
      }
      function paint() {
        const occupied = grid();
        occupied.forEach((row, r) => row.forEach((col, c) => {
          const cell = cells[r * N + c], isEnd = p.visible[r][c] !== -1;
          cell.style.color = col === -1 ? '' : FLOW_COLORS[col];
          cell.style.background = col === -1 ? '#fff' : `${FLOW_COLORS[col]}22`;
          cell.classList.toggle('pipe', col !== -1);
          cell.innerHTML = isEnd ? '<span class="flow-dot"></span>' : '';
          if (isEnd) cell.style.background = FLOW_COLORS[col];
        }));
        const bounds = board.getBoundingClientRect();
        lines.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
        lines.innerHTML = paths.map((path, col) => {
          const points = path.map(([r, c]) => {
            const b = cells[r * N + c].getBoundingClientRect();
            return `${b.left - bounds.left + b.width / 2},${b.top - bounds.top + b.height / 2}`;
          }).join(' ');
          return `<polyline points="${points}" fill="none" stroke="${FLOW_COLORS[col]}" stroke-width="${Math.max(5, cells[0].clientWidth * .32)}" stroke-linecap="round" stroke-linejoin="round"/>`;
        }).join('');
        const count = paths.filter((_, col) => connected(col)).length;
        const full = occupied.every(row => row.every(col => col !== -1));
        document.getElementById('flow-status').textContent =
          `${count} / ${p.colors} colours connected. ${full ? 'Board full!' : 'Fill every square.'}`;
        if (!solved && count === p.colors && full) {
          solved = true;
          solvedCount++;
          HS.addStars(1);
          hsConfetti(); hsAudio.playWin(); hsAudio.playClap();
          document.getElementById('flow-status').textContent = 'Puzzle solved! One star earned.';
        }
      }

      // Coordinates, rather than event targets, work on child dots, SVG lines,
      // padding and gaps, including while pointer capture retargets events.
      function cellAt(x, y) {
        const b = board.getBoundingClientRect();
        const first = cells[0].getBoundingClientRect();
        const last = cells[cells.length - 1].getBoundingClientRect();
        if (x < b.left || y < b.top || x > b.right || y > b.bottom) return null;
        const c = Math.max(0, Math.min(N - 1, Math.floor((x - first.left) / ((last.right - first.left + 4) / N))));
        const r = Math.max(0, Math.min(N - 1, Math.floor((y - first.top) / ((last.bottom - first.top + 4) / N))));
        return [r, c];
      }
      function extend(cell) {
        if (drag === -1 || !cell) return;
        const path = paths[drag], last = path[path.length - 1];
        if (same(last, cell)) return;
        if (Math.abs(last[0] - cell[0]) + Math.abs(last[1] - cell[1]) !== 1) return;
        const old = path.findIndex(pos => same(pos, cell));
        if (old >= 0) { paths[drag] = path.slice(0, old + 1); return; }
        if (connected(drag)) return;
        const occupant = grid()[cell[0]][cell[1]];
        if (occupant !== -1 && occupant !== drag) return;
        path.push(cell);
      }
      board.addEventListener('pointerdown', e => {
        if (solved || pointer !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const cell = cellAt(e.clientX, e.clientY);
        if (!cell) return;
        const col = grid()[cell[0]][cell[1]];
        if (col === -1) return;
        const isEnd = p.visible[cell[0]][cell[1]] === col;
        if (isEnd) paths[col] = [cell];
        else {
          const pos = paths[col].findIndex(point => same(point, cell));
          if (pos < 0) return;
          paths[col] = paths[col].slice(0, pos + 1);
        }
        drag = col; pointer = e.pointerId;
        lastPoint = [e.clientX, e.clientY];
        board.setPointerCapture(e.pointerId);
        e.preventDefault();
        paint();
      });
      board.addEventListener('pointermove', e => {
        if (pointer !== e.pointerId || drag === -1 || solved) return;
        e.preventDefault();
        // Interpolate sparse pointer samples so quick straight swipes do not
        // skip cells. Diagonal corner-cutting remains disallowed.
        const distance = Math.hypot(e.clientX - lastPoint[0], e.clientY - lastPoint[1]);
        const steps = Math.max(1, Math.ceil(distance / Math.max(2, cells[0].clientWidth / 4)));
        for (let step = 1; step <= steps; step++) {
          const t = step / steps;
          extend(cellAt(lastPoint[0] + (e.clientX - lastPoint[0]) * t, lastPoint[1] + (e.clientY - lastPoint[1]) * t));
        }
        lastPoint = [e.clientX, e.clientY];
        paint();
      });
      function stop(e) {
        if (pointer !== e.pointerId) return;
        const id = pointer;
        pointer = null; drag = -1; lastPoint = null;
        if (board.hasPointerCapture(id)) board.releasePointerCapture(id);
      }
      board.addEventListener('pointerup', stop);
      board.addEventListener('pointercancel', stop);
      board.addEventListener('lostpointercapture', stop);
      document.getElementById('new-puzzle').addEventListener('click', () => {
        index = (index + 1) % 72;
        draw();
      });
      const resize = new ResizeObserver(() => {
        if (board.isConnected) paint();
        else resize.disconnect();
      });
      resize.observe(board);
      paint();
    }
    draw();
  }

  window.hsRegister('flow', { icon: '🌈', title: 'Free Flow' }, () => {
    hsLevelSelect('Free Flow', '🌈', 7, {
      1: '6×6 • 4 colours', 2: '7×7 • 5 colours', 3: '8×8 • 6 colours',
      4: '9×9 • 6 colours', 5: '10×10 • 7 colours', 6: '11×11 • 7 colours', 7: '12×12 • 8 colours'
    }, render);
  });
})();
