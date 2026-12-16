// 8 Sleeper Cars — game state, input and HUD.
// Two twin berths side by side; seven changes hide in each of the
// eight cars. A find lights a reading lamp and adds 4 seconds, a miss
// draws the conductor's whistle and costs 6, a hint rings one change
// in both berths for 8 seconds.

import { SCENES, DIFF_SPOTS, TOTAL_DIFFS } from './scenes.js';
import { paintPanel } from './paint.js';
import { playFind, playMiss, playHint, playComplete } from './audio.js';

const W = 1280;
const H = 800;
const PANEL_Y = 106;
const PANEL_H = 598;
const PANEL_W = 612;
const LEFT_X = 20;
const RIGHT_X = W - 20 - PANEL_W;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = {
  mode: 'title',
  sceneIndex: 0,
  found: new Set(),
  timeLeft: SCENES[0].seconds,
  score: 0,
  streak: 0,
  bestStreak: 0,
  misses: 0,
  hintsUsed: 0,
  paused: false,
  gloom: 0,
  shake: 0,
  hintKind: null,
  hintUntil: 0,
  particles: [],
  floaters: [],
  missMarks: [],
  cursor: { x: W / 2, y: PANEL_Y + PANEL_H / 2, shown: false },
  completed: new Set(),
  lastTick: performance.now(),
  shotFrozen: false,
};

function scene() {
  return SCENES[state.sceneIndex];
}

function remaining() {
  return scene().diffs.length - state.found.size;
}

function announce(msg) {
  if (statusEl) statusEl.textContent = msg;
}

export function startScene(index) {
  state.sceneIndex = index;
  state.found = new Set();
  state.timeLeft = scene().seconds;
  state.streak = 0;
  state.misses = 0;
  state.hintsUsed = 0;
  state.paused = false;
  state.gloom = 0;
  state.hintKind = null;
  state.particles = [];
  state.floaters = [];
  state.missMarks = [];
  state.mode = 'play';
  announce(`${scene().name}. Find ${scene().diffs.length} changes before the last station.`);
}

function panelPoint(panelX, kind) {
  const s = DIFF_SPOTS[kind];
  return { x: panelX + s.x * PANEL_W, y: PANEL_Y + s.y * PANEL_H, r: s.r * PANEL_W };
}

// A find earns only a sparse ring of tiny sparks on the marker's rim:
// the found object itself stays fully visible, full-size and shrunk.
function spawnSparks(x, y, r) {
  const colors = ['#ffd97a', '#ffb45a', '#fff3c4'];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 26 + Math.random() * 34;
    state.particles.push({
      x: x + Math.cos(a) * r * 0.72, y: y + Math.sin(a) * r * 0.72,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 26,
      life: 0.7 + Math.random() * 0.3, age: 0,
      color: colors[i % colors.length], size: 1.8 + Math.random() * 1.4,
      rot: Math.random() * Math.PI,
    });
  }
}

function floater(x, y, text, color) {
  state.floaters.push({ x, y, text, color, age: 0 });
}

export function guess(x, y) {
  if (state.mode !== 'play' || state.paused) return;
  const inLeft = x >= LEFT_X && x <= LEFT_X + PANEL_W;
  const inRight = x >= RIGHT_X && x <= RIGHT_X + PANEL_W;
  if ((!inLeft && !inRight) || y < PANEL_Y || y > PANEL_Y + PANEL_H) return;
  const panelX = inLeft ? LEFT_X : RIGHT_X;
  const u = (x - panelX) / PANEL_W;
  const v = (y - PANEL_Y) / PANEL_H;

  for (const kind of scene().diffs) {
    if (state.found.has(kind)) continue;
    const s = DIFF_SPOTS[kind];
    const du = (u - s.x) * PANEL_W;
    const dv = (v - s.y) * PANEL_H;
    if (Math.hypot(du, dv) <= s.r * PANEL_W) {
      state.found.add(kind);
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.timeLeft += 4;
      state.score += 100 + state.streak * 15;
      if (state.hintKind === kind) state.hintKind = null;
      for (const px of [LEFT_X, RIGHT_X]) {
        const p = panelPoint(px, kind);
        spawnSparks(p.x, p.y, p.r);
      }
      // Float the reward clear of the marker, into the empty wall above
      // the bunk and left of the poster, never on the object or caption.
      const fx = Math.max(panelX + 92, Math.min(panelX + PANEL_W - 92, x - 95));
      floater(fx, Math.max(PANEL_Y + 30, y - s.r * PANEL_W + 2), '+4s LAMP LIT', '#ffd97a');
      playFind(state.streak);
      announce(`Found. ${remaining()} changes remain in this car.`);
      if (remaining() === 0) completeScene();
      return;
    }
  }

  state.misses += 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 6);
  state.gloom = Math.min(1, state.gloom + 0.55);
  state.shake = 7;
  state.missMarks.push({ x, y, age: 0 });
  floater(x, y - 34, '-6s WHISTLE', '#ff9a8a');
  playMiss();
  announce(`Not a change. ${remaining()} remain.`);
  if (state.timeLeft <= 0) timeUp();
}

function completeScene() {
  state.mode = 'complete';
  state.completed.add(state.sceneIndex);
  state.score += Math.round(state.timeLeft) * 5;
  playComplete();
  announce(`${scene().name} complete.`);
}

function timeUp() {
  state.mode = 'timeup';
  announce(`The train reached the last station. ${remaining()} changes were still hidden.`);
}

export function useHint() {
  if (state.mode !== 'play' || state.paused) return;
  const hidden = scene().diffs.filter((k) => !state.found.has(k));
  if (!hidden.length) return;
  state.hintKind = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintUntil = performance.now() + 1800;
  state.hintsUsed += 1;
  state.timeLeft = Math.max(0, state.timeLeft - 8);
  state.streak = 0;
  playHint();
  announce('Hint: one change is ringing.');
  if (state.timeLeft <= 0) timeUp();
}

function update(now) {
  const dt = Math.min(0.05, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.mode === 'play' && !state.paused && !state.shotFrozen) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      timeUp();
    }
  }
  state.gloom = Math.max(0, state.gloom - dt * 0.35);
  state.shake = Math.max(0, state.shake - dt * 26);
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
    p.rot += dt * 5;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const f of state.floaters) f.age += dt;
  state.floaters = state.floaters.filter((f) => f.age < 1.25);
  for (const m of state.missMarks) m.age += dt;
  state.missMarks = state.missMarks.filter((m) => m.age < 0.8);
  if (state.hintKind && now > state.hintUntil && !state.shotFrozen) state.hintKind = null;
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeader(now) {
  ctx.fillStyle = '#1c2138';
  ctx.fillRect(0, 0, W, 98);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('8 SLEEPER CARS', 24, 34);
  ctx.fillStyle = '#bcd2e0';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('find 7 changes before the last station · 56 in all', 26, 68);

  // Counter: the number the whole hunt turns on, readable shrunk.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(`${state.found.size} / ${scene().diffs.length} FOUND`, W / 2, 34);
  ctx.fillStyle = remaining() ? '#ffd97a' : '#8ee08a';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(remaining() ? `${remaining()} STILL HIDDEN` : 'ALL FOUND', W / 2, 70);

  // Reading lamps: one lights for every change found in this car.
  for (let i = 0; i < scene().diffs.length; i++) {
    const lx = W / 2 - 132 + i * 44;
    const lit = i < state.found.size;
    if (lit) {
      const g = ctx.createRadialGradient(lx, 85, 1, lx, 85, 15);
      g.addColorStop(0, 'rgba(255,205,110,0.9)');
      g.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, 85, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = lit ? '#ffc857' : '#3a4460';
    ctx.beginPath();
    ctx.moveTo(lx - 9, 91);
    ctx.lineTo(lx + 9, 91);
    ctx.lineTo(lx + 5, 80);
    ctx.lineTo(lx - 5, 80);
    ctx.closePath();
    ctx.fill();
  }

  // Timer + score + streak, right side.
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const urgent = secs <= 20 && state.mode === 'play';
  ctx.textAlign = 'right';
  ctx.fillStyle = urgent && Math.floor(now / 300) % 2 ? '#ff6b6b' : '#ffffff';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, W - 24, 34);
  ctx.fillStyle = '#bcd2e0';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`score ${state.score}   streak x${state.streak}`, W - 24, 68);

  // Time bar under the header: the run to the last station.
  const frac = Math.max(0, Math.min(1, state.timeLeft / scene().seconds));
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, 98, W, 8);
  ctx.fillStyle = frac < 0.18 ? '#ff6b6b' : frac < 0.4 ? '#ffb454' : '#ffc857';
  ctx.fillRect(0, 98, W * frac, 8);
}

const BUTTONS = [
  { id: 'hint', label: 'HINT  -8s  [H]', x: 24, w: 168 },
  { id: 'pause', label: 'PAUSE  [Space]', x: 204, w: 178 },
  { id: 'restart', label: 'RESTART  [R]', x: 394, w: 178 },
];

function drawFooter() {
  ctx.fillStyle = '#1c2138';
  ctx.fillRect(0, H - 84, W, 84);
  ctx.textBaseline = 'middle';
  for (const b of BUTTONS) {
    ctx.fillStyle = b.id === 'hint' ? '#ffc857' : '#2c3a5e';
    roundRect(b.x, H - 68, b.w, 52, 12);
    ctx.fill();
    ctx.fillStyle = b.id === 'hint' ? '#4a2c10' : '#eaf2fb';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.id === 'pause' && state.paused ? 'RESUME  [Space]' : b.label, b.x + b.w / 2, H - 41);
  }
  // The eight cars of the train, current one lit.
  SCENES.forEach((s, i) => {
    const cx = 618 + i * 56;
    ctx.fillStyle = i === state.sceneIndex ? '#ffd97a' : state.completed.has(i) ? '#3aa655' : '#2c3a5e';
    roundRect(cx - 22, H - 66, 44, 34, 7);
    ctx.fill();
    ctx.fillStyle = i === state.sceneIndex ? '#1c2138' : '#eaf2fb';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx, H - 48);
    ctx.fillStyle = '#bcd2e0';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(s.short, cx, H - 20);
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#bcd2e0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(scene().name, W - 24, H - 52);
  ctx.fillText('click a change in either berth', W - 24, H - 24);
}

function drawMarkers(now) {
  for (const kind of state.found) {
    for (const px of [LEFT_X, RIGHT_X]) {
      const p = panelPoint(px, kind);
      // Ring hugs the object centre and stops short of the poster's
      // caption line, so NIGHT LINE / THE PASS stay clean below it.
      ctx.strokeStyle = '#ffcf3f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(28,33,56,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.68 + 4, 0, Math.PI * 2);
      ctx.stroke();
      const bx = p.x + p.r * 0.50;
      const by = p.y - p.r * 0.50;
      ctx.fillStyle = '#2e9e5b';
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 0.5);
      ctx.lineTo(bx - 1.5, by + 5);
      ctx.lineTo(bx + 6.5, by - 5);
      ctx.stroke();
    }
  }
  if (state.hintKind) {
    const pulse = 1 + Math.sin(now / 130) * 0.16;
    for (const px of [LEFT_X, RIGHT_X]) {
      const p = panelPoint(px, state.hintKind);
      ctx.strokeStyle = '#4cc9f0';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const m of state.missMarks) {
    const a = 1 - m.age / 0.8;
    ctx.strokeStyle = `rgba(230,57,70,${a})`;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 15, m.y - 15);
    ctx.lineTo(m.x + 15, m.y + 15);
    ctx.moveTo(m.x + 15, m.y - 15);
    ctx.lineTo(m.x - 15, m.y + 15);
    ctx.stroke();
  }
}

function drawEffects() {
  for (const p of state.particles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px Georgia, serif';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.25);
    const y = f.y - f.age * 40;
    // Dark pill backing: the reward label reads over any berth art.
    const tw = ctx.measureText(f.text).width;
    ctx.fillStyle = 'rgba(28,33,56,0.92)';
    roundRect(f.x - tw / 2 - 14, y - 17, tw + 28, 34, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,122,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y + 1);
  }
  ctx.globalAlpha = 1;

  // Tunnel gloom closing in after a miss.
  if (state.gloom > 0.02) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78);
    g.addColorStop(0, 'rgba(10,14,34,0)');
    g.addColorStop(1, `rgba(8,12,30,${state.gloom * 0.72})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  if (state.cursor.shown && state.mode === 'play') {
    ctx.strokeStyle = '#1c2138';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(state.cursor.x, state.cursor.y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(state.cursor.x, state.cursor.y, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1c2138';
    ctx.beginPath();
    ctx.arc(state.cursor.x, state.cursor.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function panelLabels() {
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textBaseline = 'middle';
  for (const [px, label] of [[LEFT_X, 'BERTH A'], [RIGHT_X, 'BERTH B']]) {
    ctx.fillStyle = 'rgba(28,33,56,0.85)';
    roundRect(px + 12, PANEL_Y + 12, 104, 34, 9);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.textAlign = 'center';
    ctx.fillText(label, px + 64, PANEL_Y + 30);
  }
}

function overlayCard(title, lines, buttonLabel) {
  ctx.fillStyle = 'rgba(14,18,38,0.62)';
  ctx.fillRect(0, 98, W, H - 98 - 84);
  const cw = 660;
  const ch = 380;
  const cx = (W - cw) / 2;
  const cy = 150;
  ctx.fillStyle = '#fff8e7';
  roundRect(cx, cy, cw, ch, 24);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1c2138';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(title, W / 2, cy + 64);
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#33566e';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, cy + 122 + i * 34));
  ctx.fillStyle = '#b57e22';
  roundRect(W / 2 - 170, cy + ch - 92, 340, 62, 16);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(buttonLabel, W / 2, cy + ch - 60);
  return { x: W / 2 - 170, y: cy + ch - 92, w: 340, h: 62 };
}

let overlayButton = null;

function draw(now) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  ctx.fillStyle = '#12172e';
  ctx.fillRect(-12, -12, W + 24, H + 24);

  const mutated = new Set(scene().diffs);
  paintPanel(ctx, LEFT_X, PANEL_Y, PANEL_W, PANEL_H, scene(), new Set(), now);
  paintPanel(ctx, RIGHT_X, PANEL_Y, PANEL_W, PANEL_H, scene(), mutated, now);
  panelLabels();
  drawMarkers(now);
  drawEffects();
  drawHeader(now);
  drawFooter();

  overlayButton = null;
  if (state.mode === 'title') {
    overlayButton = overlayCard('8 SLEEPER CARS', [
      'Eight berths on the night train. Seven changes hide in each.',
      'A find lights a reading lamp and adds 4 seconds.',
      'A miss draws the whistle: -6 seconds. A hint costs 8.',
      `${SCENES.length} cars · ${TOTAL_DIFFS} changes · streaks raise your score`,
      'Mouse, or arrow keys + Enter. H for hint.',
    ], 'BOARD THE TRAIN');
  } else if (state.mode === 'complete') {
    const stars = state.misses === 0 && state.hintsUsed === 0 ? 3 : state.misses <= 3 ? 2 : 1;
    overlayButton = overlayCard(`${scene().short} — CLEAR!`, [
      `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}   all ${scene().diffs.length} changes found`,
      `score ${state.score} · best streak x${state.bestStreak} · misses ${state.misses} · hints ${state.hintsUsed}`,
      state.sceneIndex + 1 < SCENES.length
        ? `Next: ${SCENES[state.sceneIndex + 1].name} — less time on the clock`
        : 'Last station reached. Every berth accounted for.',
    ], state.sceneIndex + 1 < SCENES.length ? 'NEXT CAR' : 'RIDE AGAIN');
  } else if (state.mode === 'timeup') {
    overlayButton = overlayCard('LAST STATION', [
      `${remaining()} changes stayed hidden in ${scene().name}.`,
      `score ${state.score} · found ${state.found.size} of ${scene().diffs.length}`,
      'The night train runs again tomorrow.',
    ], 'TRY AGAIN');
  } else if (state.paused) {
    overlayButton = overlayCard('PAUSED', ['The train idles in the dark.'], 'RESUME');
  }
  ctx.restore();
}

function frame(now) {
  update(now);
  draw(now);
  requestAnimationFrame(frame);
}

function toCanvas(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointerdown', (evt) => {
  const { x, y } = toCanvas(evt);
  state.cursor = { x, y, shown: false };
  if (overlayButton && x >= overlayButton.x && x <= overlayButton.x + overlayButton.w &&
      y >= overlayButton.y && y <= overlayButton.y + overlayButton.h) {
    if (state.mode === 'title') startScene(0);
    else if (state.mode === 'complete') startScene((state.sceneIndex + 1) % SCENES.length);
    else if (state.mode === 'timeup') startScene(state.sceneIndex);
    else if (state.paused) state.paused = false;
    return;
  }
  if (y > H - 84) {
    for (const b of BUTTONS) {
      if (x >= b.x && x <= b.x + b.w) {
        if (b.id === 'hint') useHint();
        if (b.id === 'pause' && state.mode === 'play') state.paused = !state.paused;
        if (b.id === 'restart') startScene(state.sceneIndex);
        return;
      }
    }
    SCENES.forEach((s, i) => {
      const cx = 618 + i * 56;
      if (Math.abs(x - cx) <= 26 && y >= H - 72 && y <= H - 26) startScene(i);
    });
    return;
  }
  guess(x, y);
});

window.addEventListener('keydown', (evt) => {
  const step = evt.shiftKey ? 42 : 16;
  if (evt.key.startsWith('Arrow')) {
    state.cursor.shown = true;
    if (evt.key === 'ArrowLeft') state.cursor.x -= step;
    if (evt.key === 'ArrowRight') state.cursor.x += step;
    if (evt.key === 'ArrowUp') state.cursor.y -= step;
    if (evt.key === 'ArrowDown') state.cursor.y += step;
    state.cursor.x = Math.max(0, Math.min(W, state.cursor.x));
    state.cursor.y = Math.max(0, Math.min(H, state.cursor.y));
    evt.preventDefault();
  } else if (evt.key === 'Enter') {
    if (state.mode !== 'play') startScene(state.mode === 'complete' ? (state.sceneIndex + 1) % SCENES.length : state.sceneIndex);
    else guess(state.cursor.x, state.cursor.y);
  } else if (evt.key === 'h' || evt.key === 'H') useHint();
  else if (evt.key === 'r' || evt.key === 'R') startScene(state.sceneIndex);
  else if (evt.key === ' ') {
    if (state.mode === 'play') state.paused = !state.paused;
    evt.preventDefault();
  } else if (/^[1-8]$/.test(evt.key)) startScene(Number(evt.key) - 1);
});

// Screenshot staging: ?shot=cover|start|snow|complete drives the real
// guess() path so markers, lamps and counters are genuine game state.
function stageShot(name) {
  state.shotFrozen = true;
  const clickKind = (kind, panelX) => {
    const p = panelPoint(panelX, kind);
    guess(p.x, p.y);
  };
  const clickSpread = (kinds) => {
    kinds.filter((k) => scene().diffs.includes(k))
      .forEach((k, i) => clickKind(k, i % 2 ? RIGHT_X : LEFT_X));
    state.floaters = state.floaters.slice(-1);
  };
  if (name === 'start') {
    startScene(0);
    state.mode = 'title';
  } else if (name === 'snow') {
    startScene(3);
    clickSpread(['moon', 'curtain', 'teacup']);
    state.timeLeft = 58;
    // Score/streak stay as guess() earned them: 3 finds at streak
    // 1/2/3 = 115+130+145 = 390, streak x3.
  } else if (name === 'complete') {
    startScene(7);
    scene().diffs.forEach((k, i) => clickKind(k, i % 2 ? RIGHT_X : LEFT_X));
    state.floaters = [];
    state.particles = [];
    state.timeLeft = 29;
  } else {
    startScene(0);
    clickSpread(['suitcase', 'poster', 'cat']);
    state.timeLeft = 71;
    // Score/streak stay as guess() earned them: 3 finds at streak
    // 1/2/3 = 115+130+145 = 390, streak x3.
  }
  state.lastTick = performance.now();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
requestAnimationFrame(frame);
