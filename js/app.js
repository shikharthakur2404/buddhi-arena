import { loadStats, renderGlobalStats } from './storage.js';
import { initAshtavadhanam } from './ashtavadhanam.js';
import { initMaya } from './maya.js';
import { initKarma } from './karma.js';
import { initChaturanga } from './chaturanga.js';

function syncHomeScores() {
  const stats = loadStats();
  const f = document.getElementById('home-score-focus');
  const v = document.getElementById('home-score-viveka');
  if (f) f.textContent = stats.focus;
  if (v) v.textContent = stats.viveka;
}

function switchTab(target) {
  const buttons = document.querySelectorAll('.nav-btn');
  const panels = document.querySelectorAll('.game-panel');
  buttons.forEach((b) => b.classList.toggle('active', b.dataset.tab === target));
  panels.forEach((p) => p.classList.toggle('active', p.id === `tab-${target}`));
  syncHomeScores();
}

function initNavigation() {
  document.querySelectorAll('[data-tab]').forEach((el) => {
    el.addEventListener('click', () => {
      if (el.dataset.tab) switchTab(el.dataset.tab);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderGlobalStats();
  syncHomeScores();
  initNavigation();
  initAshtavadhanam();
  initMaya();
  initKarma();
  initChaturanga();
});
