import { addTelemetry } from './storage.js';

const PROFILES = ['fair', 'high', 'low', 'anti'];

export function initMaya() {
  const newBtn = document.getElementById('maya-new-btn');
  const roundEl = document.getElementById('maya-round');
  const capEl = document.getElementById('maya-capital');
  const rollEl = document.getElementById('maya-last-roll');
  const anomEl = document.getElementById('maya-anomaly');
  const logEl = document.getElementById('maya-log');
  const histEl = document.getElementById('maya-histogram');
  const walkBtn = document.getElementById('maya-walk-btn');

  let round = 1;
  let capital = 100;
  let betSize = 10;
  let counts = [0, 0, 0, 0, 0, 0];
  let hiddenProfile = 'fair';
  let finished = false;

  function rollDie(dir) {
    const r = Math.random();
    if (hiddenProfile === 'high') {
      return r < 0.55 ? (Math.random() < 0.5 ? 5 : 6) : Math.floor(Math.random() * 4) + 1;
    }
    if (hiddenProfile === 'low') {
      return r < 0.55 ? (Math.random() < 0.5 ? 1 : 2) : Math.floor(Math.random() * 4) + 3;
    }
    if (hiddenProfile === 'anti') {
      if (dir === 'high' && r < 0.65) return Math.floor(Math.random() * 3) + 1;
      if (dir === 'low' && r < 0.65) return Math.floor(Math.random() * 3) + 4;
    }
    return Math.floor(Math.random() * 6) + 1;
  }

  function calcAnomaly() {
    const total = counts.reduce((a, b) => a + b, 0);
    if (total < 4) return 0;
    const expected = total / 6;
    const chiSq = counts.reduce((sum, c) => sum + ((c - expected) ** 2) / expected, 0);
    return (chiSq / 5).toFixed(2);
  }

  function renderHistogram() {
    const max = Math.max(1, ...counts);
    histEl.innerHTML = counts
      .map(
        (c, i) => `
        <div class="hist-col">
          <div class="hist-bar" style="height:${Math.round((c / max) * 90)}px"></div>
          <div class="hist-lbl">${i + 1} (${c})</div>
        </div>`
      )
      .join('');
  }

  function resetMatch() {
    round = 1;
    capital = 100;
    counts = [0, 0, 0, 0, 0, 0];
    hiddenProfile = PROFILES[Math.floor(Math.random() * PROFILES.length)];
    finished = false;
    roundEl.textContent = round;
    capEl.textContent = capital;
    rollEl.textContent = '--';
    anomEl.textContent = '0.00';
    logEl.textContent = 'New Dyuta match started. Observe dice telemetry before trusting the House.';
    renderHistogram();
  }

  document.querySelectorAll('.btn-chip').forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll('.btn-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      betSize = Number(btn.dataset.bet);
    };
  });

  document.querySelectorAll('.maya-play-btn').forEach((btn) => {
    btn.onclick = () => {
      if (finished || capital <= 0) return;
      const wager = Math.min(betSize, capital);
      const dir = btn.dataset.dir;
      const d1 = rollDie(dir);
      const d2 = rollDie(dir);
      counts[d1 - 1] += 1;
      counts[d2 - 1] += 1;
      const sum = d1 + d2;

      let won = false;
      let mult = 1;
      if (dir === 'low' && sum <= 6) won = true;
      if (dir === 'high' && sum >= 8) won = true;
      if (dir === 'mid' && sum === 7) {
        won = true;
        mult = 3;
      }

      capital += won ? wager * mult : -wager;
      rollEl.textContent = `${d1}+${d2}=${sum}`;
      roundEl.textContent = Math.min(15, round);
      capEl.textContent = capital;
      anomEl.textContent = calcAnomaly();
      renderHistogram();

      logEl.textContent = won
        ? `Round ${round}: Rolled ${sum}. +${wager * mult} Prana.`
        : `Round ${round}: Rolled ${sum}. -${wager} Prana. Watch the distribution.`;

      if (capital <= 0) {
        finished = true;
        logEl.textContent = `RUIN (Yudhishthira Trap). House profile was [${hiddenProfile.toUpperCase()}].`;
        addTelemetry({ sessionDelta: 1 });
        return;
      }
      if (round >= 15) {
        finished = true;
        logEl.textContent = `15 Rounds survived. Final Prana: ${capital}. Profile: [${hiddenProfile.toUpperCase()}].`;
        addTelemetry({ vivekaDelta: Math.round(capital / 4), sessionDelta: 1 });
        return;
      }
      round += 1;
      roundEl.textContent = round;
    };
  });

  document.querySelectorAll('.maya-accuse-btn').forEach((btn) => {
    btn.onclick = () => {
      if (finished) return;
      finished = true;
      const guess = btn.dataset.profile;
      if (guess === hiddenProfile) {
        const reward = 40 + Math.max(0, 15 - round) * 3;
        logEl.textContent = `VIVEKA VICTORY! Correctly identified [${hiddenProfile.toUpperCase()}]. +${reward} Viveka.`;
        addTelemetry({ vivekaDelta: reward, sessionDelta: 1 });
      } else {
        logEl.textContent = `FALSE ACCUSATION. Actual House profile was [${hiddenProfile.toUpperCase()}].`;
        addTelemetry({ sessionDelta: 1 });
      }
    };
  });

  walkBtn.onclick = () => {
    if (finished) return;
    finished = true;
    const isRigged = hiddenProfile !== 'fair';
    const reward = isRigged ? 25 : 10;
    logEl.textContent = `TYAGA EXECUTED. Capital preserved (${capital}). House was [${hiddenProfile.toUpperCase()}]. +${reward} Viveka.`;
    addTelemetry({ vivekaDelta: reward, sessionDelta: 1 });
  };

  newBtn.onclick = resetMatch;
  resetMatch();
}
