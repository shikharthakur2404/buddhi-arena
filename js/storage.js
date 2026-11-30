const STORAGE_KEY = 'buddhi_arena_telemetry_v1';

const DEFAULT_STATS = {
  viveka: 0,
  focus: 0,
  sessions: 0,
};

export function loadStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function addTelemetry({ vivekaDelta = 0, focusDelta = 0, sessionDelta = 0 }) {
  const stats = loadStats();
  stats.viveka = Math.max(0, stats.viveka + vivekaDelta);
  stats.focus = Math.max(0, stats.focus + focusDelta);
  stats.sessions += sessionDelta;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
  renderGlobalStats(stats);
  return stats;
}

export function renderGlobalStats(stats = loadStats()) {
  const v = document.getElementById('stat-viveka');
  const f = document.getElementById('stat-focus');
  const s = document.getElementById('stat-sessions');
  if (v) v.textContent = stats.viveka;
  if (f) f.textContent = stats.focus;
  if (s) s.textContent = stats.sessions;
}
