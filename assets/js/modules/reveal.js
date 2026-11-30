import { $$, prefersReducedMotion } from './utils.js';

/**
 * Revela elementos [data-reveal] ao entrarem na viewport.
 * O atraso escalonado ("dominó") vem da variável CSS --i de cada item.
 */
export function initReveal() {
  const items = $$('[data-reveal]');
  if (!items.length) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );

  items.forEach((el) => observer.observe(el));
}
