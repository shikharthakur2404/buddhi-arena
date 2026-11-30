import { addTelemetry } from './storage.js';

const GLYPHS = {
  R: '♖',
  N: '♘',
  G: '♗',
  P: '♙',
  K: '♔',
};
const VALUES = { R: 5, N: 3, G: 3, P: 1, K: 10 };

export function initChaturanga() {
  const newBtn = document.getElementById('chat-new-btn');
  const boardEl = document.getElementById('chat-board');
  const turnEl = document.getElementById('chat-turn');
  const matPEl = document.getElementById('chat-mat-p');
  const matEEl = document.getElementById('chat-mat-e');
  const statusEl = document.getElementById('chat-status');
  const logEl = document.getElementById('chat-log');

  let grid = [];
  let selected = null;
  let legalMoves = [];
  let turn = 1;
  let over = false;

  function reset() {
    turn = 1;
    over = false;
    selected = null;
    legalMoves = [];
    grid = Array.from({ length: 6 }, () => Array(6).fill(null));

    // Enemy (top)
    const eBack = ['R', 'N', 'K', 'G', 'N', 'R'];
    eBack.forEach((t, c) => (grid[0][c] = { side: 'e', type: t }));
    for (let c = 0; c < 6; c++) grid[1][c] = { side: 'e', type: 'P' };

    // Player (bottom)
    const pBack = ['R', 'N', 'G', 'K', 'N', 'R'];
    pBack.forEach((t, c) => (grid[5][c] = { side: 'p', type: t }));
    for (let c = 0; c < 6; c++) grid[4][c] = { side: 'p', type: 'P' };

    statusEl.textContent = 'YOUR MOVE';
    logEl.textContent = 'Skirmish initialized. Capture the Enemy Raja (♔) within 16 turns.';
    render();
  }

  function inBounds(r, c) {
    return r >= 0 && r < 6 && c >= 0 && c < 6;
  }

  function getMoves(r, c) {
    const piece = grid[r][c];
    if (!piece) return [];
    const moves = [];
    const opp = piece.side === 'p' ? 'e' : 'p';

    if (piece.type === 'R') {
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          if (!grid[nr][nc]) moves.push([nr, nc]);
          else {
            if (grid[nr][nc].side === opp) moves.push([nr, nc]);
            break;
          }
          nr += dr;
          nc += dc;
        }
      });
    } else if (piece.type === 'N') {
      [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].forEach(([dr, dc]) => {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && (!grid[nr][nc] || grid[nr][nc].side === opp)) moves.push([nr, nc]);
      });
    } else if (piece.type === 'G') {
      // Gaja: 2-square diagonal leap
      [[-2, -2], [-2, 2], [2, -2], [2, 2]].forEach(([dr, dc]) => {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && (!grid[nr][nc] || grid[nr][nc].side === opp)) moves.push([nr, nc]);
      });
    } else if (piece.type === 'P') {
      const dir = piece.side === 'p' ? -1 : 1;
      if (inBounds(r + dir, c) && !grid[r + dir][c]) moves.push([r + dir, c]);
      [-1, 1].forEach((dc) => {
        const nr = r + dir;
        const nc = c + dc;
        if (inBounds(nr, nc) && grid[nr][nc] && grid[nr][nc].side === opp) moves.push([nr, nc]);
      });
    } else if (piece.type === 'K') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && (!grid[nr][nc] || grid[nr][nc].side === opp)) moves.push([nr, nc]);
        }
      }
    }
    return moves;
  }

  function enemyMove() {
    if (over) return;
    const all = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if (grid[r][c]?.side === 'e') {
          getMoves(r, c).forEach(([nr, nc]) => {
            const target = grid[nr][nc];
            const score = target ? VALUES[target.type] * 10 : Math.random();
            all.push({ r, c, nr, nc, score });
          });
        }
      }
    }
    if (all.length === 0) return;
    all.sort((a, b) => b.score - a.score);
    const best = all[0];
    const captured = grid[best.nr][best.nc];
    grid[best.nr][best.nc] = grid[best.r][best.c];
    grid[best.r][best.c] = null;

    if (captured?.type === 'K') {
      over = true;
      statusEl.textContent = 'DEFEAT';
      logEl.textContent = 'Your Raja fell. Reset and guard your core.';
      addTelemetry({ sessionDelta: 1 });
      render();
      return;
    }

    if (turn >= 16) {
      over = true;
      statusEl.textContent = 'TURN LIMIT';
      logEl.textContent = '16-turn budget exhausted without capturing enemy Raja.';
      addTelemetry({ sessionDelta: 1 });
      render();
      return;
    }

    turn += 1;
    statusEl.textContent = 'YOUR MOVE';
    render();
  }

  function onSquareClick(r, c) {
    if (over) return;
    const isLegal = legalMoves.some(([lr, lc]) => lr === r && lc === c);
    if (selected && isLegal) {
      const captured = grid[r][c];
      grid[r][c] = grid[selected.r][selected.c];
      grid[selected.r][selected.c] = null;
      selected = null;
      legalMoves = [];

      if (captured?.type === 'K') {
        over = true;
        statusEl.textContent = 'VICTORY';
        const reward = 35 + Math.max(0, 16 - turn) * 2;
        logEl.textContent = `ENEMY RAJA CAPTURED on Turn ${turn}! +${reward} Viveka.`;
        addTelemetry({ vivekaDelta: reward, focusDelta: 15, sessionDelta: 1 });
        render();
        return;
      }
      render();
      statusEl.textContent = 'ENEMY THINKING...';
      setTimeout(enemyMove, 220);
      return;
    }

    if (grid[r][c]?.side === 'p') {
      selected = { r, c };
      legalMoves = getMoves(r, c);
      render();
    } else {
      selected = null;
      legalMoves = [];
      render();
    }
  }

  function render() {
    let mp = 0;
    let me = 0;
    boardEl.innerHTML = '';
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const piece = grid[r][c];
        if (piece) {
          if (piece.side === 'p') mp += VALUES[piece.type];
          else me += VALUES[piece.type];
        }
        const sq = document.createElement('div');
        const isSel = selected && selected.r === r && selected.c === c;
        const isLeg = legalMoves.some(([lr, lc]) => lr === r && lc === c);
        sq.className = `chat-sq ${(r + c) % 2 === 0 ? 'light' : 'dark'} ${isSel ? 'selected' : ''} ${isLeg ? 'legal' : ''}`;
        if (piece) {
          sq.innerHTML = `<span class="piece-${piece.side}">${GLYPHS[piece.type]}</span>`;
        }
        sq.onclick = () => onSquareClick(r, c);
        boardEl.appendChild(sq);
      }
    }
    turnEl.textContent = turn;
    matPEl.textContent = mp;
    matEEl.textContent = me;
  }

  newBtn.onclick = reset;
  reset();
}
