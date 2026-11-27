// Keyboard + mouse input. Tracks held keys and one-shot presses.
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false };
  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
    ArrowDown: 'crouch', KeyS: 'crouch',
    ShiftLeft: 'sprint', ShiftRight: 'sprint',
    KeyP: 'pause', Escape: 'pause', Enter: 'confirm',
  };
  addEventListener('keydown', (e) => {
    const k = keyMap[e.code];
    if (k) { if (!held.has(k)) pressed.add(k); held.add(k); e.preventDefault(); }
  });
  addEventListener('keyup', (e) => { const k = keyMap[e.code]; if (k) held.delete(k); });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  canvas.addEventListener('pointerdown', () => { mouse.clicked = true; });
  return {
    down: (k) => held.has(k),
    hit: (k) => pressed.has(k),
    mouse,
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}
