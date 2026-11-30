import { addTelemetry } from './storage.js';

const CARDS = [
  {
    id: 'greed',
    name: 'GREEDY SHORTCUT (+16 Artha)',
    desc: 'Immediate +16 Artha, but plants a Dosha (T=3) on target & random neighbor.',
    artha: 16,
    doshaTimer: 3,
    doshaCount: 2,
    cleanse: false,
    shield: false,
  },
  {
    id: 'tapas',
    name: 'TAPAS // DISCIPLINE (+4 Artha)',
    desc: 'Modest +4 Artha. Neutralizes Dosha on target and orthogonal neighbors.',
    artha: 4,
    doshaTimer: 0,
    doshaCount: 0,
    cleanse: true,
    shield: false,
  },
  {
    id: 'dharma',
    name: 'DHARMA // SHIELD (+6 Artha)',
    desc: '+6 Artha. Permanently shields target cell against Dosha cascades.',
    artha: 6,
    doshaTimer: 0,
    doshaCount: 0,
    cleanse: false,
    shield: true,
  },
];

export function initKarma() {
  const newBtn = document.getElementById('karma-new-btn');
  const turnEl = document.getElementById('karma-turn');
  const arthaEl = document.getElementById('karma-artha');
  const doshaEl = document.getElementById('karma-doshas');
  const shieldEl = document.getElementById('karma-shields');
  const gridEl = document.getElementById('karma-grid');
  const cardsEl = document.getElementById('karma-cards');
  const logEl = document.getElementById('karma-log');

  let turn = 1;
  let artha = 20;
  let selectedCard = CARDS[0];
  let board = [];
  let finished = false;

  function reset() {
    turn = 1;
    artha = 20;
    finished = false;
    selectedCard = CARDS[0];
    board = Array.from({ length: 25 }, () => ({ dosha: 0, shield: false }));
    logEl.textContent = 'Timeline reset. Balance immediate Artha against delayed Dosha cascades.';
    render();
  }

  function neighbors(idx) {
    const r = Math.floor(idx / 5);
    const c = idx % 5;
    const list = [];
    if (r > 0) list.push(idx - 5);
    if (r < 4) list.push(idx + 5);
    if (c > 0) list.push(idx - 1);
    if (c < 4) list.push(idx + 1);
    return list;
  }

  function applyTurn(idx) {
    if (finished) return;
    artha += selectedCard.artha;

    if (selectedCard.shield) {
      board[idx].shield = true;
      board[idx].dosha = 0;
    }

    if (selectedCard.cleanse) {
      [idx, ...neighbors(idx)].forEach((n) => {
        board[n].dosha = 0;
      });
    }

    if (selectedCard.doshaCount > 0) {
      if (!board[idx].shield) board[idx].dosha = selectedCard.doshaTimer;
      const randIdx = Math.floor(Math.random() * 25);
      if (!board[randIdx].shield) board[randIdx].dosha = selectedCard.doshaTimer;
    }

    // Tick down existing Doshas
    let cascades = 0;
    board.forEach((cell, i) => {
      if (cell.dosha > 0) {
        cell.dosha -= 1;
        if (cell.dosha === 0) {
          // Serpent Cascade!
          cascades += 1;
          artha -= 12;
          neighbors(i).forEach((n) => {
            if (!board[n].shield && board[n].dosha === 0) {
              board[n].dosha = 2;
            }
          });
        }
      }
    });

    if (cascades > 0) {
      logEl.textContent = `Turn ${turn}: ${cascades} Serpent Cascade(s) triggered! -${cascades * 12} Artha.`;
    } else {
      logEl.textContent = `Turn ${turn}: Executed [${selectedCard.name.split(' ')[0]}].`;
    }

    if (artha <= 0) {
      finished = true;
      artha = 0;
      logEl.textContent = `COLLAPSE: Causal debt overwhelmed the field on Turn ${turn}.`;
      addTelemetry({ sessionDelta: 1 });
      render();
      return;
    }

    if (turn >= 12) {
      finished = true;
      const bonus = Math.round(artha / 3);
      logEl.textContent = `TIMELINE COMPLETE! Final Artha: ${artha}. +${bonus} Viveka.`;
      addTelemetry({ vivekaDelta: bonus, sessionDelta: 1 });
      render();
      return;
    }

    turn += 1;
    render();
  }

  function render() {
    turnEl.textContent = turn;
    arthaEl.textContent = artha;
    doshaEl.textContent = board.filter((c) => c.dosha > 0).length;
    shieldEl.textContent = board.filter((c) => c.shield).length;

    cardsEl.innerHTML = '';
    CARDS.forEach((card) => {
      const btn = document.createElement('button');
      btn.className = `karma-card-btn ${selectedCard.id === card.id ? 'selected' : ''}`;
      btn.innerHTML = `<strong>${card.name}</strong><br><small style="color:#7c8ea6">${card.desc}</small>`;
      btn.onclick = () => {
        selectedCard = card;
        render();
      };
      cardsEl.appendChild(btn);
    });

    gridEl.innerHTML = '';
    board.forEach((cell, idx) => {
      const div = document.createElement('div');
      div.className = `karma-cell ${cell.dosha > 0 ? 'dosha' : ''} ${cell.shield ? 'shield' : ''}`;
      div.textContent = cell.shield ? 'SHIELD' : cell.dosha > 0 ? `DOSHA:${cell.dosha}` : 'NODE';
      div.onclick = () => applyTurn(idx);
      gridEl.appendChild(div);
    });
  }

  newBtn.onclick = reset;
  reset();
}
