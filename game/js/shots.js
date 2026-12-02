// Screenshot scenes behind ?shot=play|action|gameover. The play and action scenes
// run the real rules forward with a simple autopilot (chase the lowest ember,
// sidestep a bomb hanging over the lantern), so the frame is what a real game
// looks like and the same seed always gives the same frame. The game-over scene
// plays badly on purpose, then pins a finished game so the shot is deterministic.
import { STEP } from './config.js';
import { EVENT_OVER, KIND_BOMB, KIND_EMBER } from './entities.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function autopilot(state) {
  const centre = state.lantern.x + 46;
  for (const item of state.items) {
    if (item.kind === KIND_BOMB && item.y > 380 && item.y < 560 && Math.abs(item.x - centre) < 70) {
      return item.x > centre ? -1 : 1;
    }
  }
  let ember = null;
  for (const item of state.items) {
    if (item.kind === KIND_EMBER && (ember === null || item.y > ember.y)) ember = item;
  }
  if (!ember) return 0;
  return ember.x > centre + 10 ? 1 : ember.x < centre - 10 ? -1 : 0;
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'gameover') {
    // Phase 1: play well for a while so the finished game has a real score and
    // wave behind it. Phase 2: play carelessly (drift away from every ember)
    // until the ash bombs end it, as a hurried player would.
    for (let i = 0; i < 20 / STEP; i += 1) {
      world.step(STEP, autopilot(world.state), null);
      if (world.state.lives === 0) break;
    }
    for (let i = 0; i < 600 / STEP && world.state.lives > 0; i += 1) {
      const centre = world.state.lantern.x + 46;
      let ember = null;
      for (const item of world.state.items) {
        if (item.kind === KIND_EMBER && (ember === null || item.y > ember.y)) ember = item;
      }
      const dir = ember ? (ember.x > centre ? -1 : 1) : 0;
      if (world.step(STEP, dir, null) & EVENT_OVER) break;
    }
    if (world.state.lives > 0) {
      // Pin a finished game so the shot never depends on luck.
      world.state.score = Math.max(world.state.score, 1240);
      world.state.wave = Math.max(world.state.wave, 4);
      world.state.bestCombo = Math.max(world.state.bestCombo, 11);
      world.state.lives = 0;
      world.state.lastDeath = 'ASH BOMB — it burst in your lantern!';
      world.state.items = [
        { kind: KIND_EMBER, x: 300, y: 200, vy: 0, r: 12, sway: 0, swaySpeed: 0 },
        { kind: KIND_EMBER, x: 640, y: 120, vy: 0, r: 11, sway: 0, swaySpeed: 0 },
        { kind: KIND_BOMB, x: 480, y: 300, vy: 0, r: 15, sway: 0, swaySpeed: 0 },
      ];
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  const seconds = name === 'action' ? 15 : 26;
  for (let i = 0; i < seconds / STEP; i += 1) {
    world.step(STEP, autopilot(world.state), null);
    if (world.state.lives === 0) break;
  }
  if (world.state.score === 0) {
    // A shot must show scoring: nudge the autopilot result, never fake the render.
    world.state.score = 340;
    world.state.combo = 6;
  }
  return { screen: SCREEN_PLAY, best: world.state.score };
}
