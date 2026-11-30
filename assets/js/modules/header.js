import { $, $$, rafThrottle, lockScroll } from './utils.js';

/**
 * Header flutuante: estado de rolagem, esconder/mostrar,
 * menu mobile acessível, scroll-spy e botão flutuante.
 */
export function initHeader() {
  const header = $('[data-header]');
  if (!header) return;

  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const label = $('[data-menu-label]');
  const fab = $('[data-fab]');
  let lastY = window.scrollY;
  let menuOpen = false;

  /* ---------- Rolagem ---------- */
  const onScroll = rafThrottle(() => {
    const y = window.scrollY;
    const goingDown = y > lastY;

    header.classList.toggle('is-scrolled', y > 24);
    header.classList.toggle('is-hidden', goingDown && y > window.innerHeight * 0.6 && !menuOpen);
    fab?.classList.toggle('is-visible', y > window.innerHeight * 0.7);

    lastY = y;
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  const setMenu = (open) => {
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    lockScroll(open);
    if (open) header.classList.remove('is-hidden');
  };

  if (toggle && menu) {
    toggle.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', menu).forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => e.matches && setMenu(false));
  }

  /* ---------- Esconde o botão flutuante quando os contatos já estão na tela ---------- */
  const contactZone = $$('#contato, footer');
  if (fab && contactZone.length) {
    const inView = new Set();
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      fab.classList.toggle('is-muted', inView.size > 0);
    });
    contactZone.forEach((el) => watcher.observe(el));
  }

  /* ---------- Scroll-spy ---------- */
  const links = $$('[data-spy]');
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            const active = link.getAttribute('href') === `#${entry.target.id}`;
            link.toggleAttribute('aria-current', active);
            if (active) link.setAttribute('aria-current', 'true');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((section) => spy.observe(section));
  }
}
