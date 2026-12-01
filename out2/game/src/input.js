// Sunnyplot — input: mouse and keyboard, translated into game coordinates
// and handed to the game's action handlers. No game rules live here.

import { CANVAS_H, CANVAS_W } from './tuning.js';

export function attachInput(canvas, handlers) {
  function toGame(event) {
    const r = canvas.getBoundingClientRect();
    const sx = CANVAS_W / r.width;
    const sy = CANVAS_H / r.height;
    return {
      x: (event.clientX - r.left) * sx,
      y: (event.clientY - r.top) * sy,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event);
    handlers.onMove(p.x, p.y);
  });

  canvas.addEventListener('mouseleave', () => {
    handlers.onLeave();
  });

  canvas.addEventListener('click', (event) => {
    const p = toGame(event);
    handlers.onClick(p.x, p.y);
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === '1') handlers.onTool('plant');
    else if (key === '2') handlers.onTool('water');
    else if (key === '3') handlers.onTool('harvest');
    else if (key === '4') handlers.onTool('hoe');
    else if (key === 'n') handlers.onEndDay();
    else if (key === 'b') handlers.onShop();
    else if (key === 'r') handlers.onRefill();
    else if (key === 'm') handlers.onMute();
    else if (key === 'escape') handlers.onEscape();
    else if (key === 'enter' || key === ' ') handlers.onConfirm();
  });
}
