# BUDDHI ARENA

**Cognitive Strategy & Classical Indian Philosophy Training Suite**

Buddhi Arena is a zero-dependency, browser-based suite of four strategy and focus games. It translates principles from classical Indian strategic literature (such as *Chaturanga*, *Ashtavadhanam*, and *Paramapada*) into universal cognitive exercises for navigating modern information overload, probability bias, and second-order consequences.

> Designed to be immediately understandable regardless of cultural or philosophical background—every concept is paired with plain-English mechanics and cognitive science framing.

---

## Games & Mental Models

| Module | Cognitive Skill | Philosophical Inspiration | Core Mechanic |
| :--- | :--- | :--- | :--- |
| **01 // ASHTAVADHANAM** | Working memory & distraction resistance | *Ashtavadhanam* & *Pratyahara* (sensory gating) | Solve arithmetic + 2-Back pattern matching concurrently while ignoring high-salience fake urgency alerts. |
| **02 // MAYA** | Bayesian inference & sunk-cost exit | *Mahabharata* (Dyuta / rigged-dice awareness) | Observe live die-face frequencies and an Anomaly Index to detect whether the House is Fair, Loaded, or Anti-Player—or execute a Strategic Exit (*Tyaga*). |
| **03 // KARMA** | Second-order systems thinking | *Paramapada Sopanam* (original Snakes & Ladders) | 12-turn 5×5 grid balancing immediate gains against delayed systemic debt cascades (*Dosha*) using discipline (*Tapas*) and structural shields (*Dharma*). |
| **04 // CHATURANGA** | Tactical coordination & sacrifice calculus | *Chaturanga* (6th-century Indian ancestor of Chess) | 6×6 4-division tactical skirmish (*Ratha* Rook, *Ashva* Knight, *Gaja* 2-square diagonal leap, *Padati* Infantry) to capture the enemy Sovereign (*Raja*) within 16 turns. |

See [PLAYER_GUIDE.md](./PLAYER_GUIDE.md) for step-by-step instructions and [MIND_DOWNLOADS.md](./MIND_DOWNLOADS.md) for the underlying mental models.

---

## Tech Stack & Architecture
- **Frontend:** Pure HTML5, CSS3, and modular ES6 JavaScript (zero build step, zero external runtime dependencies).
- **Persistence:** Client-side `localStorage` only (`js/storage.js`).
- **Design:** High-contrast OLED dark HUD interface, responsive across desktop and mobile.

---

## Privacy, GDPR & Disclaimer
- **100% Client-Side:** No backend, no cookies, no third-party analytics, and no personal data collection (GDPR-friendly by design).
- **Scope:** Educational cognitive strategy and philosophy exercises only—not intended as medical, clinical, or therapeutic advice.

---

## Quick Start

```bash
git clone https://github.com/shikharthakur2404/buddhi-arena.git
cd buddhi-arena
python3 -m http.server 8080
```
Open `http://localhost:8080` in your browser, or deploy the directory directly to GitHub Pages, Vercel, or Netlify.
