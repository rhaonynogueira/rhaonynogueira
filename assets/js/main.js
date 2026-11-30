/**
 * Ponto de entrada — inicializa os módulos de interface.
 * Cada módulo verifica se seus elementos existem, então o mesmo arquivo
 * serve tanto o index.html quanto o orcamento.html.
 */
import { $$ } from './modules/utils.js';
import { initHeader } from './modules/header.js';
import { initReveal } from './modules/reveal.js';
import { initSpotlight } from './modules/spotlight.js';
import { initTilt } from './modules/tilt.js';
import { initMagnetic } from './modules/magnetic.js';
import { initParallax } from './modules/parallax.js';
import { initGallery } from './modules/gallery.js';
import { initReels } from './modules/reels.js';
import { initBudgetForm } from './modules/budget-form.js';

const modules = [
  initHeader,
  initReveal,
  initSpotlight,
  initTilt,
  initMagnetic,
  initParallax,
  initGallery,
  initReels,
  initBudgetForm,
];

modules.forEach((init) => {
  try {
    init();
  } catch (error) {
    console.error(`[${init.name}]`, error);
  }
});

/* Dados dinâmicos */
const year = new Date().getFullYear();
$$('[data-year]').forEach((el) => { el.textContent = year; });
$$('[data-years-since]').forEach((el) => { el.textContent = year - Number(el.dataset.yearsSince); });

/* Dispara a entrada do hero quando a imagem principal estiver pronta */
const heroImg = document.querySelector('.hero__img');
const start = () => requestAnimationFrame(() => document.body.classList.add('is-loaded'));
if (heroImg && !heroImg.complete) {
  heroImg.addEventListener('load', start, { once: true });
  heroImg.addEventListener('error', start, { once: true });
  setTimeout(start, 1800); // segurança em conexões lentas
} else {
  start();
}
