import { addTelemetry } from './storage.js';

const SYMBOLS = ['◆', '▲', '●', '■', '✦'];
const BAIT_MESSAGES = [
  'URGENT: +500 BONUS! CLICK NOW',
  'SYSTEM BREACH DETECTED — CLAIM SHIELD',
  'CRITICAL ALERT: FREE ARTHA DROP',
  'MAYA OFFER: DOUBLE SCORE INSTANTLY',
  'WARNING: TIMER RESET AVAILABLE',
];

export function initAshtavadhanam() {
  const startBtn = document.getElementById('ash-start-btn');
  const timeEl = document.getElementById('ash-time');
  const scoreEl = document.getElementById('ash-score');
  const eqEl = document.getElementById('ash-equanimity');
  const ignEl = document.getElementById('ash-ignored');
  const mathQ = document.getElementById('ash-math-q');
  const mathOpts = document.getElementById('ash-math-opts');
  const nbackSym = document.getElementById('ash-nback-sym');
  const nbackStep = document.getElementById('ash-nback-step');
  const nbackMatch = document.getElementById('ash-nback-match');
  const nbackNext = document.getElementById('ash-nback-next');
  const baitZone = document.getElementById('ash-bait-zone');

  let active = false;
  let timerId = null;
  let baitId = null;
  let timeLeft = 60;
  let score = 0;
  let equanimity = 100;
  let baitIgnored = 0;
  let history = [];
  let currentAnswer = 0;

  function genMath() {
    const a = Math.floor(Math.random() * 24) + 5;
    const b = Math.floor(Math.random() * 19) + 3;
    const isAdd = Math.random() > 0.4;
    currentAnswer = isAdd ? a + b : a - b;
    mathQ.textContent = `${a} ${isAdd ? '+' : '-'} ${b} = ?`;

    const choices = new Set([currentAnswer]);
    while (choices.size < 4) {
      const offset = Math.floor(Math.random() * 9) - 4;
      if (offset !== 0) choices.add(currentAnswer + offset);
    }
    const shuffled = [...choices].sort(() => Math.random() - 0.5);
    mathOpts.innerHTML = '';
    shuffled.forEach((val) => {
      const btn = document.createElement('button');
      btn.className = 'btn-secondary';
      btn.textContent = val;
      btn.disabled = !active;
      btn.onclick = () => {
        if (!active) return;
        if (val === currentAnswer) {
          score += 10;
        } else {
          score = Math.max(0, score - 5);
          equanimity = Math.max(0, equanimity - 5);
        }
        updateHUD();
        genMath();
      };
      mathOpts.appendChild(btn);
    });
  }

  function advanceNBack(claimedMatch) {
    if (!active) return;
    const len = history.length;
    if (claimedMatch && len >= 3) {
      const isMatch = history[len - 1] === history[len - 3];
      if (isMatch) {
        score += 15;
      } else {
        equanimity = Math.max(0, equanimity - 10);
      }
    }
    // 35% chance to repeat N-2 symbol
    let nextSym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    if (history.length >= 2 && Math.random() < 0.35) {
      nextSym = history[history.length - 2];
    }
    history.push(nextSym);
    nbackSym.textContent = nextSym;
    nbackStep.textContent = history.length;
    updateHUD();
  }

  function spawnBait() {
    if (!active) return;
    baitZone.innerHTML = '';
    const msg = BAIT_MESSAGES[Math.floor(Math.random() * BAIT_MESSAGES.length)];
    const btn = document.createElement('button');
    btn.className = 'bait-btn';
    btn.textContent = msg;
    let clicked = false;
    btn.onclick = () => {
      if (!active || clicked) return;
      clicked = true;
      equanimity = Math.max(0, equanimity - 20);
      score = Math.max(0, score - 15);
      btn.remove();
      baitZone.innerHTML = '<div class="idle-msg" style="color:#ef4444;">MAYA HIJACK! -20% Equanimity.</div>';
      updateHUD();
    };
    baitZone.appendChild(btn);

    setTimeout(() => {
      if (active && !clicked && baitZone.contains(btn)) {
        btn.remove();
        baitIgnored += 1;
        score += 5;
        baitZone.innerHTML = '<div class="idle-msg" style="color:#10b981;">Vikshepa resisted (+5).</div>';
        updateHUD();
      }
    }, 3200);
  }

  function updateHUD() {
    timeEl.textContent = timeLeft;
    scoreEl.textContent = score;
    eqEl.textContent = equanimity;
    ignEl.textContent = baitIgnored;
  }

  function stopDrill() {
    active = false;
    clearInterval(timerId);
    clearInterval(baitId);
    nbackMatch.disabled = true;
    nbackNext.disabled = true;
    startBtn.disabled = false;
    startBtn.textContent = 'RE-RUN 60s DRILL';
    baitZone.innerHTML = `<div class="idle-msg">DRILL COMPLETE. Score: ${score} | Equanimity: ${equanimity}%</div>`;
    addTelemetry({
      focusDelta: Math.round((score * equanimity) / 100),
      sessionDelta: 1,
    });
  }

  startBtn.onclick = () => {
    active = true;
    timeLeft = 60;
    score = 0;
    equanimity = 100;
    baitIgnored = 0;
    history = [SYMBOLS[0], SYMBOLS[1]];
    nbackSym.textContent = history[1];
    nbackStep.textContent = history.length;
    nbackMatch.disabled = false;
    nbackNext.disabled = false;
    startBtn.disabled = true;
    baitZone.innerHTML = '<div class="idle-msg">Firewall active. Ignore deceptive prompts.</div>';
    updateHUD();
    genMath();

    timerId = setInterval(() => {
      timeLeft -= 1;
      updateHUD();
      if (timeLeft <= 0) stopDrill();
    }, 1000);

    baitId = setInterval(spawnBait, 4800);
  };

  nbackMatch.onclick = () => advanceNBack(true);
  nbackNext.onclick = () => advanceNBack(false);
  genMath();
}
