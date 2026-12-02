// The renderer: every pixel is drawn on one canvas — night sky, lantern, embers,
// ash bombs and the HUD (score top-centre, lives top-left, wave top-right).
import { FIELD, LANTERN, START_LIVES } from './config.js';
import { KIND_BOMB } from './entities.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: (i * 137.5) % FIELD.width, y: (i * 89.3) % 300, r: 0.6 + (i % 3) * 0.5, tw: (i % 5) * 0.7 });
  }
  function lanternIcon(x, y, scale, lit) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = lit ? '#ffb347' : '#3a3345';
    ctx.strokeStyle = lit ? '#ffd23f' : '#55506a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -14, 7, Math.PI, 0);
    ctx.stroke();
    roundRect(-11, -8, 22, 22, 4);
    ctx.fill();
    ctx.stroke();
    if (lit) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(0, 3, 4.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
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
  function drawSky(time) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, '#12082b');
    g.addColorStop(0.55, '#241040');
    g.addColorStop(1, '#3d1a2e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const s of stars) {
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(time + s.tw));
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Distant ember-lit hills.
    ctx.fillStyle = '#1a0e33';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.quadraticCurveTo(240, 440, 480, 505);
    ctx.quadraticCurveTo(720, 560, 960, 470);
    ctx.lineTo(960, 640);
    ctx.lineTo(0, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#160a24';
    ctx.fillRect(0, 596, FIELD.width, 44);
    ctx.fillStyle = '#2c1a12';
    ctx.fillRect(0, 596, FIELD.width, 4);
  }
  function drawLantern(x, time) {
    const flick = 1 + Math.sin(time * 9) * 0.08;
    const glow = ctx.createRadialGradient(x + LANTERN.width / 2, LANTERN.y, 4, x + LANTERN.width / 2, LANTERN.y, 120);
    glow.addColorStop(0, 'rgba(255,190,80,0.55)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 80, LANTERN.y - 110, LANTERN.width + 160, 220);
    // Handle.
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + LANTERN.width / 2, LANTERN.y - 2, 20, Math.PI, 0);
    ctx.stroke();
    // Body.
    const bg = ctx.createLinearGradient(x, LANTERN.y, x, LANTERN.y + LANTERN.height);
    bg.addColorStop(0, '#ffb347');
    bg.addColorStop(1, '#e07b2a');
    ctx.fillStyle = bg;
    roundRect(x, LANTERN.y, LANTERN.width, LANTERN.height, 8);
    ctx.fill();
    ctx.strokeStyle = '#7a4a12';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Flame.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(x + LANTERN.width / 2, LANTERN.y + 8, 9 * flick, 13 * flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.ellipse(x + LANTERN.width / 2, LANTERN.y + 12, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Base feet.
    ctx.fillStyle = '#7a4a12';
    ctx.fillRect(x + 6, LANTERN.y + LANTERN.height - 2, 14, 5);
    ctx.fillRect(x + LANTERN.width - 20, LANTERN.y + LANTERN.height - 2, 14, 5);
  }
  function drawItems(state, time) {
    for (const item of state.items) {
      if (item.kind === KIND_BOMB) {
        const glow = ctx.createRadialGradient(item.x, item.y, 2, item.x, item.y, 34);
        glow.addColorStop(0, 'rgba(255,90,78,0.5)');
        glow.addColorStop(1, 'rgba(255,90,78,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(item.x, item.y, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#23202b';
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff5a4e';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Fuse spark.
        const sx = item.x + Math.sin(time * 12 + item.sway) * 4;
        ctx.fillStyle = '#ffd23f';
        ctx.beginPath();
        ctx.arc(sx, item.y - item.r - 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff5a4e';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', item.x, item.y + 1);
      } else {
        const glow = ctx.createRadialGradient(item.x, item.y, 2, item.x, item.y, 30);
        glow.addColorStop(0, 'rgba(255,170,40,0.85)');
        glow.addColorStop(1, 'rgba(255,170,40,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(item.x, item.y, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff9d2e';
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath();
        ctx.arc(item.x - 2, item.y - 2, item.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  function drawHud(state) {
    // Score, top centre.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('SCORE', FIELD.width / 2, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(String(state.score), FIELD.width / 2, 60);
    // Combo under the score.
    if (state.combo >= 2) {
      ctx.fillStyle = state.combo >= 10 ? '#ff5a4e' : '#ffb347';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`COMBO x${state.combo}`, FIELD.width / 2, 84);
    }
    // Lives, top-left corner as lantern icons.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('LIVES', 18, 26);
    for (let i = 0; i < START_LIVES; i += 1) lanternIcon(34 + i * 34, 52, 1, i < state.lives);
    // Wave, top-right corner.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('WAVE', FIELD.width - 18, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(String(state.wave), FIELD.width - 18, 60);
    ctx.textAlign = 'center';
  }
  function drawFloaters(state) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px sans-serif';
    for (const f of state.floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      ctx.fillStyle = f.color;
      // Keep the text on screen: long floaters near an edge are pulled inward.
      const fx = Math.max(110, Math.min(FIELD.width - 110, f.x));
      ctx.fillText(f.text, fx, f.y);
    }
    ctx.globalAlpha = 1;
  }
  function drawBanner(state) {
    if (state.bannerT <= 0 || !state.banner) return;
    ctx.globalAlpha = Math.min(1, state.bannerT);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(state.banner, FIELD.width / 2, 150);
    ctx.globalAlpha = 1;
  }
  function panel(title, lines, accent) {
    ctx.fillStyle = 'rgba(10,6,20,0.82)';
    roundRect(180, 130, 600, 380, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(title, FIELD.width / 2, 210);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 262 + i * 34));
  }
  function draw(state, screen, best) {
    const time = state.time;
    drawSky(time);
    if (screen !== SCREEN_TITLE) {
      drawItems(state, time);
      drawLantern(state.lantern.x, time);
      drawFloaters(state);
    }
    drawHud(state);
    drawBanner(state);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255,60,40,${Math.min(0.35, state.flash)})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(10,6,20,0.55)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawLantern(FIELD.width / 2 - LANTERN.width / 2, time);
      panel('EMBERFALL', [
        'Catch the falling embers in your lantern.',
        'Dodge the ash bombs — 3 hits and the light goes out.',
        'Edge catches pay +25. Combos pay more every 5 in a row.',
        '',
        'Move:  Arrow keys / A D  or mouse     Pause: P     Mute: M',
        '',
        'PRESS SPACE OR CLICK TO START',
      ], '#ffb347');
      if (best > 0) {
        ctx.fillStyle = '#ffd23f';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`BEST  ${best}`, FIELD.width / 2, 478);
      }
    } else if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(10,6,20,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      panel('PAUSED', ['Press P or Space to keep playing.'], '#9aa3b2');
    } else if (screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(10,6,20,0.72)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      panel('GAME OVER', [
        state.lastDeath || 'The light went out.',
        '',
        `FINAL SCORE   ${state.score}`,
        `WAVE REACHED   ${state.wave}      BEST COMBO   x${state.bestCombo}`,
        `BEST SCORE   ${Math.max(best, state.score)}`,
        '',
        'PRESS R OR CLICK — INSTANT RESTART',
      ], '#ff5a4e');
    }
  }
  return { draw };
}
