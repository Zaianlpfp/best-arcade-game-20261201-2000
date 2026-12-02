// The world: the lantern, falling embers and ash bombs, combo, waves and lives.
// One step advances everything by dt; collisions return an event bitmask so the
// boot code can play the right sound and message for each death or catch.
import { FIELD, LANTERN, START_LIVES, EMBER_POINTS, EDGE_BONUS, COMBO_STEP } from './config.js';
import { waveConfig } from './waves.js';

export const KIND_EMBER = 'ember';
export const KIND_BOMB = 'bomb';
export const EVENT_CATCH = 1;
export const EVENT_EDGE = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_WAVE = 16;
export const EVENT_MISS = 32;

export function createWorld(random) {
  const state = freshState();
  function freshState() {
    return {
      score: 0, lives: START_LIVES, wave: 1, combo: 0, bestCombo: 0,
      caughtInWave: 0, time: 0, spawnTimer: 0.5,
      lantern: { x: FIELD.width / 2 - LANTERN.width / 2 },
      items: [], floaters: [],
      banner: '', bannerT: 0, flash: 0, lastDeath: '',
    };
  }
  function reset() { Object.assign(state, freshState()); state.banner = 'CATCH THE EMBERS'; state.bannerT = 2.2; }
  function spawn() {
    const cfg = waveConfig(state.wave);
    if (state.items.length >= cfg.maxFalling) return;
    const isBomb = random() < cfg.bombChance;
    state.items.push({
      kind: isBomb ? KIND_BOMB : KIND_EMBER,
      x: 24 + random() * (FIELD.width - 48),
      y: -18,
      vy: cfg.fallSpeed * (0.85 + random() * 0.4),
      r: isBomb ? 15 : 10 + random() * 5,
      sway: random() * Math.PI * 2,
      swaySpeed: 1 + random() * 2,
    });
  }
  function addFloater(x, y, text, color) {
    state.floaters.push({ x, y, text, color, life: 1 });
  }
  function step(dt, dir, mouseTarget) {
    state.time += dt;
    if (state.bannerT > 0) state.bannerT -= dt;
    if (state.flash > 0) state.flash -= dt;
    for (const f of state.floaters) { f.y -= 34 * dt; f.life -= dt * 1.1; }
    state.floaters = state.floaters.filter((f) => f.life > 0);

    // Lantern: keyboard moves at full speed this frame; mouse glides to the pointer.
    const L = state.lantern;
    if (mouseTarget !== null && mouseTarget !== undefined) {
      const target = Math.max(0, Math.min(FIELD.width - LANTERN.width, mouseTarget - LANTERN.width / 2));
      const diff = target - L.x;
      L.x += Math.max(-LANTERN.speed * dt, Math.min(LANTERN.speed * dt, diff));
    } else if (dir !== 0) {
      L.x = Math.max(0, Math.min(FIELD.width - LANTERN.width, L.x + dir * LANTERN.speed * dt));
    }

    const cfg = waveConfig(state.wave);
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) { spawn(); state.spawnTimer = cfg.spawnEvery * (0.7 + random() * 0.6); }

    let events = 0;
    const centre = L.x + LANTERN.width / 2;
    for (const item of state.items) {
      item.sway += item.swaySpeed * dt;
      item.y += item.vy * dt;
      item.x += Math.sin(item.sway) * 14 * dt;
      const inCatchBand = item.y > LANTERN.y - 10 && item.y < LANTERN.y + LANTERN.height + 6;
      const overLantern = item.x > L.x - 4 && item.x < L.x + LANTERN.width + 4;
      if (inCatchBand && overLantern) {
        item.dead = true;
        if (item.kind === KIND_BOMB) {
          state.lives -= 1;
          state.combo = 0;
          state.flash = 0.45;
          state.lastDeath = 'ASH BOMB — it burst in your lantern!';
          addFloater(centre, LANTERN.y - 26, 'ASH BOMB! -1 LIFE', '#ff5a4e');
          events |= EVENT_HIT;
          if (state.lives <= 0) events |= EVENT_OVER;
        } else {
          const edge = Math.abs(item.x - centre) > LANTERN.width * 0.28;
          state.combo += 1;
          state.bestCombo = Math.max(state.bestCombo, state.combo);
          const comboBonus = Math.floor(state.combo / COMBO_STEP) * 5;
          const gained = EMBER_POINTS + comboBonus + (edge ? EDGE_BONUS : 0);
          state.score += gained;
          state.caughtInWave += 1;
          addFloater(item.x, item.y - 14, edge ? `EDGE CATCH +${gained}` : `+${gained}`, edge ? '#ffd23f' : '#ffb347');
          events |= edge ? EVENT_EDGE : EVENT_CATCH;
          if (state.caughtInWave >= waveConfig(state.wave).quota) {
            state.wave += 1;
            state.caughtInWave = 0;
            state.banner = `WAVE ${state.wave} — FASTER!`;
            state.bannerT = 2.0;
            events |= EVENT_WAVE;
          }
        }
      } else if (item.y > FIELD.height + 20) {
        item.dead = true;
        if (item.kind === KIND_EMBER) {
          if (state.combo >= 3) addFloater(item.x, FIELD.height - 60, 'DROPPED — COMBO LOST', '#9aa3b2');
          state.combo = 0;
          events |= EVENT_MISS;
        }
      }
    }
    state.items = state.items.filter((i) => !i.dead);
    return events;
  }
  return { state, reset, step };
}
