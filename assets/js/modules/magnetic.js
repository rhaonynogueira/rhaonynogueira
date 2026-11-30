import { $$, prefersReducedMotion, hasFinePointer } from './utils.js';

/**
 * Botões magnéticos: o botão é levemente atraído pelo cursor.
 * O rótulo interno se desloca menos, criando sensação de profundidade.
 */
export function initMagnetic() {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  $$('[data-magnetic]').forEach((el) => {
    const strength = Number(el.dataset.magnetic) || 0.28;

    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      el.style.setProperty('--mx', `${(dx * strength).toFixed(1)}px`);
      el.style.setProperty('--my', `${(dy * strength).toFixed(1)}px`);
    });

    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--mx', '0px');
      el.style.setProperty('--my', '0px');
    });
  });
}
