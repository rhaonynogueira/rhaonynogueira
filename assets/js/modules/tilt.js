import { $$, clamp, prefersReducedMotion, hasFinePointer } from './utils.js';

/**
 * Tilt 3D em [data-tilt] e borda luminosa que segue o cursor em [data-glow].
 * Ativo apenas em dispositivos com mouse e sem preferência por movimento reduzido.
 */
export function initTilt() {
  if (!hasFinePointer()) return;

  // Borda luminosa (puramente visual, não altera layout)
  $$('[data-glow]').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--px', `${event.clientX - rect.left}px`);
      el.style.setProperty('--py', `${event.clientY - rect.top}px`);
    });
  });

  if (prefersReducedMotion()) return;

  $$('[data-tilt]').forEach((el) => {
    const max = Number(el.dataset.tilt) || 5;

    el.addEventListener('pointerenter', () => {
      el.classList.add('is-tilting');
      el.style.willChange = 'transform';
    });

    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const px = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
      const py = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
      el.style.setProperty('--rx', `${(-py * max * 2).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(px * max * 2).toFixed(2)}deg`);
    });

    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      // remove will-change após a transição de retorno
      setTimeout(() => { el.style.willChange = ''; }, 650);
    });
  });
}
