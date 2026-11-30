import { $, lerp, prefersReducedMotion, hasFinePointer } from './utils.js';

/**
 * Luz de palco que acompanha o cursor no hero.
 * Em telas de toque, a luz "passeia" sozinha de forma suave.
 * Só anima enquanto o hero está visível.
 */
export function initSpotlight() {
  const stage = $('[data-spotlight]');
  if (!stage || prefersReducedMotion()) return;

  const current = { x: 70, y: 35 };
  const target = { x: 70, y: 35 };
  let visible = true;
  let frame = null;
  let pointerActive = false;
  const fine = hasFinePointer();

  const tick = (time) => {
    if (!pointerActive || !fine) {
      // Deriva automática (figura de Lissajous lenta)
      target.x = 60 + Math.sin(time / 2600) * 22;
      target.y = 35 + Math.cos(time / 3400) * 15;
    }
    current.x = lerp(current.x, target.x, 0.06);
    current.y = lerp(current.y, target.y, 0.06);
    stage.style.setProperty('--sx', `${current.x.toFixed(2)}%`);
    stage.style.setProperty('--sy', `${current.y.toFixed(2)}%`);
    frame = visible ? requestAnimationFrame(tick) : null;
  };

  if (fine) {
    stage.addEventListener('pointermove', (event) => {
      const rect = stage.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width) * 100;
      target.y = ((event.clientY - rect.top) / rect.height) * 100;
      pointerActive = true;
    });
    stage.addEventListener('pointerleave', () => { pointerActive = false; });
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(tick);
  }).observe(stage);
}
