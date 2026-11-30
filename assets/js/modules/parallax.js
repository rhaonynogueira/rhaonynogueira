import { $$, rafThrottle, prefersReducedMotion } from './utils.js';

/**
 * Parallax leve: elementos [data-parallax="velocidade"] se deslocam
 * proporcionalmente à distância do centro da viewport.
 * Escreve apenas a variável CSS --parallax (usada em transform).
 */
export function initParallax() {
  const items = $$('[data-parallax]');
  if (!items.length || prefersReducedMotion()) return;

  const visible = new Set();

  const update = rafThrottle(() => {
    const viewportCenter = window.innerHeight / 2;
    visible.forEach((el) => {
      const speed = Number(el.dataset.parallax) || 0.1;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - viewportCenter) * speed * -1;
      el.style.setProperty('--parallax', `${offset.toFixed(1)}px`);
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    });
    update();
  }, { rootMargin: '20% 0px' });

  items.forEach((el) => observer.observe(el));
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}
