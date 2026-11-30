import { renderGlobalStats } from './storage.js';
import { initAshtavadhanam } from './ashtavadhanam.js';
import { initMaya } from './maya.js';
import { initKarma } from './karma.js';
import { initChaturanga } from './chaturanga.js';

function initNavigation() {
  const buttons = document.querySelectorAll('.nav-btn');
  const panels = document.querySelectorAll('.game-panel');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => b.classList.remove('active'));
      panels.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${target}`)?.classList.add('active');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderGlobalStats();
  initNavigation();
  initAshtavadhanam();
  initMaya();
  initKarma();
  initChaturanga();
});
