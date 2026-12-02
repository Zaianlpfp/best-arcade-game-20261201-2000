// Keyboard + mouse input. Direction is read every frame so the lantern answers
// in the same frame a key is pressed; mouse position steers it directly.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let mouseX = null;
  let mouseActive = false;

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyR') actions |= ACTION_CONFIRM;
    if (e.code === 'KeyP' || e.code === 'Escape') actions |= ACTION_PAUSE;
    if (e.code === 'KeyM') actions |= ACTION_MUTE;
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * 960;
    mouseActive = true;
  });
  canvas.addEventListener('pointerdown', () => { actions |= ACTION_CONFIRM; });
  return {
    direction() {
      const left = keys.has('ArrowLeft') || keys.has('KeyA');
      const right = keys.has('ArrowRight') || keys.has('KeyD');
      if (left && !right) { mouseActive = false; return -1; }
      if (right && !left) { mouseActive = false; return 1; }
      return 0;
    },
    mouseTarget() { return mouseActive ? mouseX : null; },
    clearMouse() { mouseActive = false; mouseX = null; },
    takeActions() { const a = actions; actions = 0; return a; },
  };
}
