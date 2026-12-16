// Paints one sleeper-car berth panel. `mutated` is a Set of difference
// kinds that differ from the twin berth; every kind flips exactly one
// big, readable object at its DIFF_SPOTS anchor.

import { DIFF_SPOTS } from './scenes.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 ? r * 0.38 : r;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// The view rolling past the window, one landscape per car.
function landscape(ctx, x, y, w, h, scene, rand) {
  const horizon = y + h * 0.68;
  ctx.fillStyle = 'rgba(10,16,34,0.88)';
  if (scene.land === 'pines' || scene.land === 'hills') {
    ctx.beginPath();
    ctx.moveTo(x, horizon);
    for (let i = 0; i <= 8; i++) {
      ctx.lineTo(x + (i / 8) * w, horizon - Math.sin(i * 1.6 + 1) * h * 0.10 - h * 0.04);
    }
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  }
  if (scene.land === 'pines') {
    ctx.fillStyle = '#0d2030';
    for (let i = 0; i < 11; i++) {
      const tx = x + 12 + i * (w - 24) / 10 + (rand() - 0.5) * 8;
      const th = h * (0.20 + rand() * 0.16);
      ctx.beginPath();
      ctx.moveTo(tx, horizon - th);
      ctx.lineTo(tx - th * 0.30, horizon + 4);
      ctx.lineTo(tx + th * 0.30, horizon + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(tx - 2, horizon, 4, 9);
    }
  }
  if (scene.land === 'peaks' || scene.land === 'snow') {
    const peaks = [0.34, 0.52, 0.40, 0.60, 0.44];
    peaks.forEach((p, i) => {
      const bx = x + i * w * 0.22;
      const bw = w * 0.34;
      const top = y + h * (1 - p) - h * 0.10;
      ctx.fillStyle = scene.land === 'snow' ? '#31456b' : '#1b2745';
      ctx.beginPath();
      ctx.moveTo(bx, horizon + h * 0.06);
      ctx.lineTo(bx + bw / 2, top);
      ctx.lineTo(bx + bw, horizon + h * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#eef4fb';
      ctx.beginPath();
      ctx.moveTo(bx + bw / 2 - bw * 0.13, top + h * 0.11);
      ctx.lineTo(bx + bw / 2, top);
      ctx.lineTo(bx + bw / 2 + bw * 0.13, top + h * 0.11);
      ctx.lineTo(bx + bw / 2 + bw * 0.04, top + h * 0.075);
      ctx.lineTo(bx + bw / 2 - bw * 0.05, top + h * 0.10);
      ctx.closePath();
      ctx.fill();
    });
  }
  if (scene.land === 'dunes') {
    ctx.fillStyle = '#3a2440';
    for (const [off, amp] of [[0, 0.16], [0.30, 0.10]]) {
      ctx.beginPath();
      ctx.moveTo(x, horizon + h * 0.10);
      ctx.quadraticCurveTo(x + w * (0.3 + off), horizon - h * amp, x + w * (0.62 + off), horizon + h * 0.06);
      ctx.quadraticCurveTo(x + w * (0.85 + off), horizon + h * 0.12, x + w, horizon + h * 0.02);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (scene.land === 'river' || scene.land === 'sea') {
    ctx.fillStyle = scene.land === 'sea' ? '#14334d' : '#1b3350';
    ctx.fillRect(x, horizon - h * 0.04, w, h * 0.36);
    ctx.strokeStyle = 'rgba(190,225,250,0.75)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const wy = horizon + rand() * h * 0.24;
      const wx = x + rand() * w * 0.82;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 16 + rand() * 26, wy);
      ctx.stroke();
    }
    if (scene.land === 'river') {
      ctx.fillStyle = '#0d1c30';
      ctx.fillRect(x, horizon - h * 0.10, w, 5);
      for (let i = 0; i < 6; i++) ctx.fillRect(x + 14 + i * w / 5.4, horizon - h * 0.10, 5, h * 0.16);
    }
  }
  if (scene.land === 'town') {
    for (let i = 0; i < 8; i++) {
      const bw = w * (0.09 + rand() * 0.05);
      const bh = h * (0.16 + rand() * 0.24);
      const bx = x + i * w * 0.125;
      ctx.fillStyle = '#1c2138';
      ctx.fillRect(bx, horizon + h * 0.08 - bh, bw, bh);
      ctx.fillStyle = '#ffd97a';
      for (let r2 = 0; r2 < 4; r2++) {
        for (let c = 0; c < 2; c++) {
          if (rand() > 0.45) ctx.fillRect(bx + 5 + c * bw * 0.45, horizon + h * 0.08 - bh + 6 + r2 * bh * 0.22, 5, 7);
        }
      }
    }
  }
  if (scene.land === 'snow') {
    ctx.fillStyle = '#dbe7f4';
    ctx.fillRect(x, horizon + h * 0.05, w, h * 0.27);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 34; i++) {
      ctx.beginPath();
      ctx.arc(x + rand() * w, y + rand() * h * 0.8, 1.6 + rand() * 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Track bed rushing by at the bottom of the glass.
  ctx.fillStyle = 'rgba(6,10,22,0.92)';
  ctx.fillRect(x, y + h * 0.90, w, h * 0.10);
  ctx.strokeStyle = 'rgba(200,215,235,0.8)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.925);
  ctx.lineTo(x + w, y + h * 0.925);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,60,0.9)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 10; i++) {
    const tx = x + i * w / 9;
    ctx.beginPath();
    ctx.moveTo(tx, y + h * 0.915);
    ctx.lineTo(tx - 7, y + h * 0.985);
    ctx.stroke();
  }
}

export function paintPanel(ctx, px, py, pw, ph, scene, mutated, timeMs) {
  const X = (u) => px + u * pw;
  const Y = (v) => py + v * ph;
  const U = pw / 100;
  const rand = rng(4711 + scene.id.length * 1319);
  const has = (k) => mutated.has(k);

  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();

  // Berth wall: warm panelling with a darker wainscot.
  const wall = ctx.createLinearGradient(0, py, 0, py + ph);
  wall.addColorStop(0, scene.wall[0]);
  wall.addColorStop(1, scene.wall[1]);
  ctx.fillStyle = wall;
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(0,0,0,0.20)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(X(i / 8), py);
    ctx.lineTo(X(i / 8), Y(0.88));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.10)';
  ctx.fillRect(px, py, pw, ph * 0.05);
  // Floor with a runner rug.
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(px, Y(0.88), pw, ph * 0.12);
  ctx.fillStyle = '#7a3049';
  rr(ctx, X(0.05), Y(0.905), pw * 0.90, ph * 0.075, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8c98a';
  ctx.lineWidth = 2.4;
  rr(ctx, X(0.07), Y(0.915), pw * 0.86, ph * 0.055, 8);
  ctx.stroke();
  ctx.fillStyle = '#e8c98a';
  for (let i = 0; i < 9; i++) {
    ctx.save();
    ctx.translate(X(0.12 + i * 0.095), Y(0.942));
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4.5, -4.5, 9, 9);
    ctx.restore();
  }

  // ---- Luggage rack across the top ----
  ctx.fillStyle = scene.trim;
  ctx.fillRect(X(0.03), Y(0.195), pw * 0.94, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.fillRect(X(0.03), Y(0.195) + 7, pw * 0.94, 3);
  ctx.strokeStyle = 'rgba(230,200,150,0.65)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 13; i++) {
    ctx.beginPath();
    ctx.moveTo(X(0.045 + i * 0.076), Y(0.195));
    ctx.lineTo(X(0.045 + i * 0.076), Y(0.045));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(X(0.03), Y(0.045));
  ctx.lineTo(X(0.97), Y(0.045));
  ctx.stroke();

  // Diff: suitcase — teal with two stickers, or red with three.
  {
    const s = DIFF_SPOTS.suitcase;
    const cx = X(s.x), cy = Y(s.y);
    const body = has('suitcase') ? '#c0392b' : '#1f7a8c';
    ctx.fillStyle = body;
    rr(ctx, cx - U * 7.4, cy - U * 4.6, U * 14.8, U * 9.4, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    ctx.fillRect(cx - U * 7.4, cy - U * 0.6, U * 14.8, U * 1.1);
    ctx.strokeStyle = '#5d4030';
    ctx.lineWidth = U * 0.9;
    for (const dx of [-4.6, 4.6]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * U, cy - U * 4.6);
      ctx.lineTo(cx + dx * U, cy + U * 4.8);
      ctx.stroke();
    }
    ctx.strokeStyle = '#3a2a20';
    ctx.lineWidth = U * 0.8;
    ctx.beginPath();
    ctx.arc(cx, cy - U * 4.6, U * 2.3, Math.PI, 0);
    ctx.stroke();
    const stickers = has('suitcase')
      ? [[-5.6, -2.8, '#ffd166'], [0.4, 2.4, '#ffffff'], [5.4, -2.6, '#8ee08a']]
      : [[-5.6, -2.8, '#ffd166'], [5.4, 2.2, '#ffffff']];
    for (const [dx, dy, col] of stickers) {
      ctx.fillStyle = col;
      ctx.save();
      ctx.translate(cx + dx * U, cy + dy * U);
      ctx.rotate(-0.16);
      rr(ctx, -U * 1.5, -U * 1.05, U * 3.0, U * 2.1, 3);
      ctx.fill();
      ctx.restore();
    }
  }

  // Diff: hat — a bowler on the rack hook, or gone.
  if (!has('hat')) {
    const s = DIFF_SPOTS.hat;
    const cx = X(s.x), cy = Y(s.y);
    ctx.fillStyle = '#2e2a4a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + U * 1.9, U * 5.6, U * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + U * 1.7, U * 3.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c94f6d';
    ctx.fillRect(cx - U * 3.5, cy + U * 0.55, U * 7.0, U * 1.15);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx - U * 1.5, cy - U * 0.9, U * 1.5, U * 0.8, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // The empty hook stays, so the absence reads fair.
    const s = DIFF_SPOTS.hat;
    ctx.strokeStyle = '#e8c98a';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(X(s.x), Y(0.045));
    ctx.lineTo(X(s.x), Y(s.y) + U * 1.2);
    ctx.quadraticCurveTo(X(s.x) + U * 2.4, Y(s.y) + U * 2.6, X(s.x) + U * 3.0, Y(s.y) + U * 0.6);
    ctx.stroke();
  }

  // Diff: clock — the berth clock tells another hour.
  {
    const s = DIFF_SPOTS.clock;
    const cx = X(s.x), cy = Y(s.y), cr = U * 4.3;
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a3b';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#33566e';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * cr * 0.80, cy + Math.sin(a) * cr * 0.80, i % 3 ? 1.8 : 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    const hourA = (has('clock') ? 11.1 : 6.05) / 12 * Math.PI * 2 - Math.PI / 2;
    const minA = (has('clock') ? 0.14 : 0.02) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#22333b';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourA) * cr * 0.52, cy + Math.sin(hourA) * cr * 0.52);
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minA) * cr * 0.78, cy + Math.sin(minA) * cr * 0.78);
    ctx.stroke();
    ctx.fillStyle = '#c94f6d';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diff: bell — the conductor's service bell, brass or silver.
  {
    const s = DIFF_SPOTS.bell;
    const cx = X(s.x), cy = Y(s.y);
    const metal = has('bell') ? '#c8d2dc' : '#e0a83c';
    const dark = has('bell') ? '#8d99ae' : '#b57e22';
    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.arc(cx, cy + U * 2.6, U * 4.0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.fillRect(cx - U * 4.6, cy + U * 2.6, U * 9.2, U * 1.0);
    ctx.beginPath();
    ctx.arc(cx, cy - U * 1.9, U * 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx - U * 1.7, cy + U * 0.4, U * 1.1, U * 1.9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Folded towels beside the bell, static dressing.
    ctx.fillStyle = '#eef2f5';
    rr(ctx, cx + U * 5.6, cy + U * 1.2, U * 4.6, U * 2.3, 4);
    ctx.fill();
    ctx.fillStyle = '#bcd2e0';
    rr(ctx, cx + U * 5.9, cy - U * 0.9, U * 4.0, U * 2.1, 4);
    ctx.fill();
  }

  // ---- Window with the night rolling past ----
  const wx = X(0.055), wy = Y(0.235), ww = pw * 0.515, wh = ph * 0.375;
  ctx.fillStyle = scene.trim;
  rr(ctx, wx - 9, wy - 9, ww + 18, wh + 18, 20);
  ctx.fill();
  ctx.save();
  rr(ctx, wx, wy, ww, wh, 14);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(0.6, scene.sky[1]);
  sky.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);
  for (let i = 0; i < 42; i++) {
    const sx = wx + rand() * ww;
    const sy = wy + rand() * wh * 0.55;
    if (i % 7 === 0) star(ctx, sx, sy, 4.6, 'rgba(255,244,200,0.95)');
    else {
      ctx.fillStyle = `rgba(255,244,200,${0.45 + rand() * 0.5})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.3 + rand() * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Diff: moon — a pale crescent, or a full amber moon.
  {
    const s = DIFF_SPOTS.moon;
    const mx = X(s.x), my = Y(s.y);
    const mr = U * (has('moon') ? 4.5 : 3.9);
    const glow = ctx.createRadialGradient(mx, my, 2, mx, my, mr * 2.6);
    glow.addColorStop(0, has('moon') ? 'rgba(255,180,90,0.85)' : 'rgba(240,240,210,0.7)');
    glow.addColorStop(1, 'rgba(240,240,210,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = has('moon') ? '#ffb45a' : '#f4f1de';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    if (has('moon')) {
      ctx.fillStyle = 'rgba(190,110,50,0.55)';
      for (const [dx, dy, r2] of [[-1.4, -1.0, 0.9], [1.2, 0.8, 1.15], [-0.4, 1.9, 0.7]]) {
        ctx.beginPath();
        ctx.arc(mx + dx * U, my + dy * U, r2 * U * 0.62, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = scene.sky[0];
      ctx.beginPath();
      ctx.arc(mx + mr * 0.52, my - mr * 0.30, mr * 0.86, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  landscape(ctx, wx, wy, ww, wh, scene, rand);

  // Diff: signal — the trackside signal shows green, or red.
  {
    const s = DIFF_SPOTS.signal;
    const cx = X(s.x), cy = Y(s.y);
    ctx.fillStyle = '#10182c';
    ctx.fillRect(cx - 3, cy + U * 1.0, 6, wh * 0.20);
    ctx.fillRect(cx - U * 1.7, cy - U * 4.4, U * 3.4, U * 6.4);
    const litTop = has('signal');
    for (const [dy, col, lit] of [[-2.7, '#e63946', litTop], [0.6, '#2ecc71', !litTop]]) {
      if (lit) {
        const g = ctx.createRadialGradient(cx, cy + dy * U, 1, cx, cy + dy * U, U * 3.4);
        g.addColorStop(0, col === '#e63946' ? 'rgba(230,57,70,0.85)' : 'rgba(46,204,113,0.85)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy + dy * U, U * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = lit ? col : 'rgba(120,130,150,0.5)';
      ctx.beginPath();
      ctx.arc(cx, cy + dy * U, U * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Glass sheen.
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(wx + ww * 0.10, wy);
  ctx.lineTo(wx + ww * 0.34, wy);
  ctx.lineTo(wx + ww * 0.14, wy + wh);
  ctx.lineTo(wx, wy + wh);
  ctx.lineTo(wx, wy + wh * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Curtains on a brass rod. Diff: curtain — the right curtain is
  // tied back open, or drawn halfway across the glass.
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wx - 14, wy - 16);
  ctx.lineTo(wx + ww + 14, wy - 16);
  ctx.stroke();
  const curtainPanel = (cx0, width, flip) => {
    ctx.fillStyle = scene.curtain;
    ctx.beginPath();
    ctx.moveTo(cx0, wy - 14);
    ctx.lineTo(cx0 + width, wy - 14);
    ctx.quadraticCurveTo(cx0 + width * (flip ? 0.55 : 0.85), wy + wh * 0.45,
      cx0 + width * (flip ? 0.30 : 0.62), wy + wh + 8);
    ctx.lineTo(cx0, wy + wh + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2.2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx0 + width * i / 4, wy - 12);
      ctx.quadraticCurveTo(cx0 + width * i / 4 - (flip ? 6 : 2), wy + wh * 0.5,
        cx0 + width * (i / 4) * 0.62, wy + wh + 6);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8c98a';
    ctx.fillRect(cx0, wy + wh + 2, width * 0.62, 5);
  };
  curtainPanel(wx - 10, ww * 0.17, false);
  if (has('curtain')) {
    // Drawn: a broad panel sweeping in from the right.
    ctx.save();
    ctx.translate(wx + ww + 10, 0);
    ctx.scale(-1, 1);
    curtainPanel(0, ww * 0.42, true);
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(wx + ww + 10, 0);
    ctx.scale(-1, 1);
    curtainPanel(0, ww * 0.17, false);
    ctx.restore();
    // Tie-back sash on the open curtain.
    ctx.fillStyle = '#e8c98a';
    ctx.beginPath();
    ctx.ellipse(wx + ww - ww * 0.045, wy + wh * 0.52, 7, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Windowsill with a small vase, static dressing.
  ctx.fillStyle = scene.trim;
  ctx.fillRect(wx - 12, wy + wh + 9, ww + 24, 8);

  // Diff: poster — the route poster shows a sunrise, or a peak.
  {
    const s = DIFF_SPOTS.poster;
    const cx = X(s.x), cy = Y(s.y);
    const pw2 = U * 15.5, ph2 = U * 19.5;
    ctx.fillStyle = '#8a5a3b';
    rr(ctx, cx - pw2 / 2 - 5, cy - ph2 / 2 - 5, pw2 + 10, ph2 + 10, 6);
    ctx.fill();
    ctx.fillStyle = has('poster') ? '#54386e' : '#1f6b6b';
    ctx.fillRect(cx - pw2 / 2, cy - ph2 / 2, pw2, ph2);
    if (has('poster')) {
      ctx.fillStyle = '#eef4fb';
      ctx.beginPath();
      ctx.moveTo(cx - pw2 * 0.36, cy + ph2 * 0.18);
      ctx.lineTo(cx, cy - ph2 * 0.34);
      ctx.lineTo(cx + pw2 * 0.36, cy + ph2 * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#9db8d4';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ph2 * 0.34);
      ctx.lineTo(cx + pw2 * 0.36, cy + ph2 * 0.18);
      ctx.lineTo(cx + pw2 * 0.02, cy + ph2 * 0.18);
      ctx.closePath();
      ctx.fill();
      star(ctx, cx - pw2 * 0.30, cy - ph2 * 0.32, 6, '#ffe9a8');
    } else {
      ctx.fillStyle = '#ffb45a';
      ctx.beginPath();
      ctx.arc(cx, cy + ph2 * 0.10, pw2 * 0.27, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffd97a';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * pw2 * 0.34, cy + ph2 * 0.10 + Math.sin(a) * pw2 * 0.34);
        ctx.lineTo(cx + Math.cos(a) * pw2 * 0.44, cy + ph2 * 0.10 + Math.sin(a) * pw2 * 0.44);
        ctx.stroke();
      }
      ctx.fillStyle = '#123f3f';
      ctx.beginPath();
      ctx.moveTo(cx - pw2 / 2, cy + ph2 * 0.10);
      ctx.quadraticCurveTo(cx - pw2 * 0.2, cy - ph2 * 0.02, cx + pw2 * 0.05, cy + ph2 * 0.10);
      ctx.quadraticCurveTo(cx + pw2 * 0.28, cy + ph2 * 0.0, cx + pw2 / 2, cy + ph2 * 0.10);
      ctx.lineTo(cx + pw2 / 2, cy + ph2 * 0.24);
      ctx.lineTo(cx - pw2 / 2, cy + ph2 * 0.24);
      ctx.closePath();
      ctx.fill();
    }
    // Caption sits low on the poster, clear of the found-marker ring.
    ctx.fillStyle = '#fff6e0';
    ctx.font = `bold ${Math.round(U * 2.4)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(has('poster') ? 'THE PASS' : 'NIGHT LINE', cx, cy + ph2 * 0.405);
    ctx.fillRect(cx - pw2 * 0.30, cy + ph2 * 0.465, pw2 * 0.60, 3);
  }

  // Car number plate beside the poster.
  {
    const carNo = scene.name.match(/Car (\d)/)[1];
    ctx.fillStyle = '#22333b';
    rr(ctx, X(0.605), Y(0.245), U * 7.6, U * 5.2, 6);
    ctx.fill();
    ctx.strokeStyle = '#e8c98a';
    ctx.lineWidth = 2;
    rr(ctx, X(0.605) + 3, Y(0.245) + 3, U * 7.6 - 6, U * 5.2 - 6, 4);
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.font = `bold ${Math.round(U * 2.3)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`CAR ${carNo}`, X(0.605) + U * 3.8, Y(0.245) + U * 2.65);
  }

  // ---- Upper bunk ----
  const bunkX = X(0.595), bunkW = pw * 0.385;
  ctx.fillStyle = scene.trim;
  ctx.fillRect(bunkX - 6, Y(0.615), bunkW + 12, 9);
  ctx.fillStyle = '#e8e0d0';
  rr(ctx, bunkX, Y(0.565), bunkW, ph * 0.052, 8);
  ctx.fill();
  // Pillow at the head of the upper bunk.
  ctx.fillStyle = '#fff6e0';
  rr(ctx, bunkX + 6, Y(0.525), U * 10.5, ph * 0.052, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,130,90,0.6)';
  ctx.lineWidth = 2;
  rr(ctx, bunkX + 11, Y(0.532), U * 9.0, ph * 0.038, 8);
  ctx.stroke();
  // Folded blanket strip along the upper bunk.
  ctx.fillStyle = scene.blanket;
  rr(ctx, bunkX + U * 12.5, Y(0.552), bunkW - U * 13.5, ph * 0.058, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(bunkX + U * 12.5, Y(0.552) + 5, bunkW - U * 13.5, 4);
  // Safety rail.
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(bunkX + U * 2, Y(0.505));
  ctx.lineTo(bunkX + bunkW - U * 2, Y(0.505));
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(bunkX + U * 3 + i * (bunkW - U * 6) / 5, Y(0.505));
    ctx.lineTo(bunkX + U * 3 + i * (bunkW - U * 6) / 5, Y(0.565));
    ctx.stroke();
  }

  // Diff: cat — asleep on the upper bunk, or awake and watching.
  {
    const s = DIFF_SPOTS.cat;
    const cx = X(s.x), cy = Y(s.y);
    const awake = has('cat');
    ctx.fillStyle = '#e8913a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + U * 2.2, U * 5.6, U * 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stripes on the loaf.
    ctx.strokeStyle = 'rgba(150,80,30,0.65)';
    ctx.lineWidth = 3;
    for (const dx of [-1.5, 0.8, 3.0]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * U, cy + U * 0.4);
      ctx.quadraticCurveTo(cx + (dx + 0.5) * U, cy + U * 2.2, cx + dx * U, cy + U * 4.0);
      ctx.stroke();
    }
    const headY = awake ? cy - U * 2.4 : cy + U * 0.6;
    const headX = cx - U * 4.6;
    ctx.fillStyle = '#e8913a';
    ctx.beginPath();
    ctx.arc(headX, headY, U * 2.9, 0, Math.PI * 2);
    ctx.fill();
    for (const dx of [-2.2, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(headX + dx * U, headY - U * 2.1);
      ctx.lineTo(headX + (dx + 0.7) * U, headY - U * 4.3);
      ctx.lineTo(headX + (dx + 1.9) * U, headY - U * 2.0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2b8c6';
      ctx.beginPath();
      ctx.moveTo(headX + (dx + 0.45) * U, headY - U * 2.2);
      ctx.lineTo(headX + (dx + 0.75) * U, headY - U * 3.6);
      ctx.lineTo(headX + (dx + 1.35) * U, headY - U * 2.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8913a';
    }
    // Tail curling round the front.
    ctx.strokeStyle = '#e8913a';
    ctx.lineWidth = U * 1.15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + U * 5.2, cy + U * 3.4);
    ctx.quadraticCurveTo(cx + U * 7.4, cy + U * 2.4, cx + U * 6.6, cy - U * (awake ? 1.6 : 0.4));
    ctx.stroke();
    ctx.strokeStyle = '#22333b';
    ctx.lineWidth = 2.8;
    for (const dx of [-1.35, 0.85]) {
      if (awake) {
        ctx.fillStyle = '#22333b';
        ctx.beginPath();
        ctx.arc(headX + dx * U, headY - U * 0.3, U * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(headX + dx * U + 2, headY - U * 0.45, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(headX + dx * U, headY - U * 0.45, U * 0.62, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#e56b8c';
    ctx.beginPath();
    ctx.moveTo(headX - U * 0.45, headY + U * 0.75);
    ctx.lineTo(headX + U * 0.25, headY + U * 0.75);
    ctx.lineTo(headX - U * 0.1, headY + U * 1.25);
    ctx.closePath();
    ctx.fill();
    if (!awake) {
      ctx.fillStyle = 'rgba(210,225,250,0.95)';
      ctx.font = `bold ${Math.round(U * 2.9)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText('z', headX - U * 4.4, headY - U * 3.6);
      ctx.font = `bold ${Math.round(U * 2.1)}px Georgia, serif`;
      ctx.fillText('z', headX - U * 5.9, headY - U * 1.9);
    }
  }

  // Ladder up to the top bunk.
  ctx.strokeStyle = scene.trim;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const dx of [0, U * 4.4]) {
    ctx.beginPath();
    ctx.moveTo(X(0.545) + dx, Y(0.50));
    ctx.lineTo(X(0.545) + dx, Y(0.875));
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(X(0.545), Y(0.555 + i * 0.075));
    ctx.lineTo(X(0.545) + U * 4.4, Y(0.555 + i * 0.075));
    ctx.stroke();
  }

  // Diff: lamp — the reading lamp lit warm, or dark.
  {
    const s = DIFF_SPOTS.lamp;
    const cx = X(s.x), cy = Y(s.y);
    if (!has('lamp')) {
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, U * 8.5);
      g.addColorStop(0, 'rgba(255,205,110,0.85)');
      g.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, U * 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#3a2a20';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - U * 2.6, cy + U * 3.4);
    ctx.quadraticCurveTo(cx - U * 3.2, cy - U * 0.6, cx - U * 1.2, cy - U * 2.2);
    ctx.stroke();
    ctx.fillStyle = has('lamp') ? '#5a6b72' : '#ffc857';
    ctx.beginPath();
    ctx.moveTo(cx - U * 3.1, cy + U * 1.6);
    ctx.lineTo(cx + U * 3.1, cy + U * 1.6);
    ctx.lineTo(cx + U * 1.7, cy - U * 2.6);
    ctx.lineTo(cx - U * 1.7, cy - U * 2.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(cx - U * 3.1, cy + U * 1.6, U * 6.2, U * 0.55);
    if (!has('lamp')) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(cx, cy + U * 2.3, U * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- Lower bunk ----
  ctx.fillStyle = scene.trim;
  ctx.fillRect(bunkX - 6, Y(0.875), bunkW + 12, 9);
  ctx.fillStyle = '#e8e0d0';
  rr(ctx, bunkX, Y(0.825), bunkW, ph * 0.052, 8);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  rr(ctx, bunkX + 6, Y(0.782), U * 10.5, ph * 0.052, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,130,90,0.6)';
  ctx.lineWidth = 2;
  rr(ctx, bunkX + 11, Y(0.789), U * 9.0, ph * 0.038, 8);
  ctx.stroke();
  // Headboard panel behind the pillows.
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  rr(ctx, bunkX - 4, Y(0.655), U * 13.5, ph * 0.215, 10);
  ctx.fill();

  // Diff: blanket — striped wool, or polka-dot in the twin.
  {
    const s = DIFF_SPOTS.blanket;
    const bx = bunkX + U * 12.5;
    const bw = bunkW - U * 13.5;
    const by = Y(0.795);
    const bh = ph * 0.085;
    ctx.fillStyle = scene.blanket;
    rr(ctx, bx, by, bw, bh, 9);
    ctx.fill();
    ctx.save();
    rr(ctx, bx, by, bw, bh, 9);
    ctx.clip();
    if (has('blanket')) {
      ctx.fillStyle = 'rgba(255,246,224,0.92)';
      for (let r2 = 0; r2 < 3; r2++) {
        for (let c = 0; c < 6; c++) {
          ctx.beginPath();
          ctx.arc(bx + U * 2.6 + c * U * 4.1 + (r2 % 2) * U * 2.0, by + bh * (0.24 + r2 * 0.27), U * 1.05, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.fillStyle = 'rgba(255,246,224,0.92)';
      for (let c = 0; c < 6; c++) ctx.fillRect(bx + U * 1.8 + c * U * 4.1, by, U * 1.7, bh);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(bx, by + bh - 7, bw, 7);
    ctx.restore();
    // Folded top edge.
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    rr(ctx, bx, by, bw, 8, 4);
    ctx.fill();
    void s;
  }

  // ---- Table under the window ----
  const tableY = Y(0.785);
  ctx.fillStyle = scene.trim;
  rr(ctx, X(0.06), tableY, pw * 0.42, 10, 4);
  ctx.fill();
  ctx.fillRect(X(0.10), tableY + 10, 8, Y(0.885) - tableY);
  ctx.fillRect(X(0.43), tableY + 10, 8, Y(0.885) - tableY);
  ctx.fillStyle = '#e8e0d0';
  rr(ctx, X(0.075), tableY - 6, pw * 0.39, 8, 4);
  ctx.fill();
  // A little vase with one flower, static dressing.
  ctx.fillStyle = '#4a7a9c';
  ctx.beginPath();
  ctx.moveTo(X(0.265), tableY - 6);
  ctx.lineTo(X(0.272), tableY - U * 3.4);
  ctx.lineTo(X(0.288), tableY - U * 3.4);
  ctx.lineTo(X(0.295), tableY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(X(0.28), tableY - U * 3.2);
  ctx.quadraticCurveTo(X(0.275), tableY - U * 5.4, X(0.285), tableY - U * 6.6);
  ctx.stroke();
  ctx.fillStyle = '#ff8fab';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(X(0.285) + Math.cos(a) * 7, tableY - U * 7.1 + Math.sin(a) * 7, 6.4, 4.2, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  ctx.arc(X(0.285), tableY - U * 7.1, 4.4, 0, Math.PI * 2);
  ctx.fill();

  // Diff: teacup — a red cup steaming, or a teal cup gone cold.
  {
    const s = DIFF_SPOTS.teacup;
    const cx = X(s.x), cy = Y(s.y);
    if (!has('teacup')) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const dx of [-1.6, 0.9]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * U, cy - U * 2.6);
        ctx.quadraticCurveTo(cx + (dx - 0.9) * U, cy - U * 4.4, cx + dx * U, cy - U * 6.0);
        ctx.stroke();
      }
    }
    ctx.fillStyle = has('teacup') ? '#1f7a8c' : '#c0392b';
    ctx.beginPath();
    ctx.moveTo(cx - U * 3.4, cy - U * 1.9);
    ctx.lineTo(cx + U * 3.4, cy - U * 1.9);
    ctx.quadraticCurveTo(cx + U * 3.0, cy + U * 2.4, cx, cy + U * 2.6);
    ctx.quadraticCurveTo(cx - U * 3.0, cy + U * 2.4, cx - U * 3.4, cy - U * 1.9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = has('teacup') ? '#1f7a8c' : '#c0392b';
    ctx.lineWidth = U * 0.75;
    ctx.beginPath();
    ctx.arc(cx + U * 3.9, cy + U * 0.1, U * 1.55, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.fillStyle = '#6b3a2e';
    ctx.beginPath();
    ctx.ellipse(cx, cy - U * 1.9, U * 3.15, U * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.ellipse(cx, cy + U * 3.1, U * 4.5, U * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,130,90,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + U * 3.1, U * 3.2, U * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Diff: book — open at the good chapter, or shut with a red cover.
  {
    const s = DIFF_SPOTS.book;
    const cx = X(s.x), cy = Y(s.y);
    if (has('book')) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.08);
      ctx.fillStyle = '#8e2f3c';
      rr(ctx, -U * 4.6, -U * 3.1, U * 9.2, U * 6.4, 5);
      ctx.fill();
      ctx.fillStyle = '#fff6e0';
      ctx.fillRect(U * 3.4, -U * 2.7, U * 1.0, U * 5.6);
      ctx.strokeStyle = '#e8c98a';
      ctx.lineWidth = 2.4;
      rr(ctx, -U * 3.7, -U * 2.2, U * 6.6, U * 4.6, 4);
      ctx.stroke();
      star(ctx, -U * 0.4, 0, U * 1.5, '#ffd97a');
      ctx.restore();
    } else {
      ctx.fillStyle = '#2e5d4b';
      ctx.beginPath();
      ctx.moveTo(cx, cy - U * 2.6);
      ctx.quadraticCurveTo(cx - U * 2.8, cy - U * 3.8, cx - U * 5.6, cy - U * 3.0);
      ctx.lineTo(cx - U * 5.6, cy + U * 2.9);
      ctx.quadraticCurveTo(cx - U * 2.8, cy + U * 2.1, cx, cy + U * 3.2);
      ctx.quadraticCurveTo(cx + U * 2.8, cy + U * 2.1, cx + U * 5.6, cy + U * 2.9);
      ctx.lineTo(cx + U * 5.6, cy - U * 3.0);
      ctx.quadraticCurveTo(cx + U * 2.8, cy - U * 3.8, cx, cy - U * 2.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff8e7';
      ctx.beginPath();
      ctx.moveTo(cx, cy - U * 2.2);
      ctx.quadraticCurveTo(cx - U * 2.6, cy - U * 3.3, cx - U * 5.0, cy - U * 2.6);
      ctx.lineTo(cx - U * 5.0, cy + U * 2.4);
      ctx.quadraticCurveTo(cx - U * 2.6, cy + U * 1.7, cx, cy + U * 2.7);
      ctx.quadraticCurveTo(cx + U * 2.6, cy + U * 1.7, cx + U * 5.0, cy + U * 2.4);
      ctx.lineTo(cx + U * 5.0, cy - U * 2.6);
      ctx.quadraticCurveTo(cx + U * 2.6, cy - U * 3.3, cx, cy - U * 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,110,140,0.75)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const ly = cy - U * 1.5 + i * U * 1.05;
        ctx.beginPath();
        ctx.moveTo(cx - U * 4.3, ly);
        ctx.quadraticCurveTo(cx - U * 2.2, ly - 3, cx - U * 0.7, ly + 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + U * 0.7, ly + 2);
        ctx.quadraticCurveTo(cx + U * 2.2, ly - 3, cx + U * 4.3, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(120,90,60,0.8)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - U * 2.2);
      ctx.lineTo(cx, cy + U * 2.7);
      ctx.stroke();
    }
  }

  // Diff: slippers — a pair waiting by the rug, or one wandered off.
  {
    const s = DIFF_SPOTS.slippers;
    const cy = Y(s.y);
    const slipper = (cx, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(cx, cy, U * 4.3, U * 1.65, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - U * 2.2, cy - U * 1.15, U * 2.3, U * 1.5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,246,224,0.9)';
      ctx.beginPath();
      ctx.ellipse(cx - U * 2.2, cy - U * 1.5, U * 1.55, U * 0.85, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + U * 1.55, U * 4.3, U * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    slipper(X(s.x) - U * 3.4, '#c94f6d');
    if (!has('slippers')) slipper(X(s.x) + U * 4.6, '#c94f6d');
  }

  // Hanging strap and a coat hook, static dressing near the door side.
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(X(0.545), Y(0.045));
  ctx.lineTo(X(0.545), Y(0.16));
  ctx.stroke();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(X(0.545), Y(0.195), U * 2.2, 0, Math.PI * 2);
  ctx.stroke();

  // Panel frame.
  ctx.strokeStyle = 'rgba(20,14,24,0.85)';
  ctx.lineWidth = 6;
  ctx.strokeRect(px + 3, py + 3, pw - 6, ph - 6);
  ctx.strokeStyle = 'rgba(232,201,138,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 8, py + 8, pw - 16, ph - 16);

  void timeMs;
  ctx.restore();
}
