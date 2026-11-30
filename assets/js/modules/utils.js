/**
 * Utilitários compartilhados entre os módulos.
 */
export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

export const prefersReducedMotion = () => reducedQuery.matches;
export const hasFinePointer = () => finePointerQuery.matches;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
export const lerp = (start, end, amount) => start + (end - start) * amount;

/** Garante no máximo uma execução por frame. */
export function rafThrottle(callback) {
  let frame = null;
  return (...args) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      callback(...args);
    });
  };
}

/** Bloqueia/libera a rolagem do body. */
export const lockScroll = (locked) => document.body.classList.toggle('is-locked', locked);
