import { $, $$, rafThrottle } from './utils.js';

/**
 * Carrossel de YouTube Shorts:
 * - scroll-snap nativo + setas + arrastar com o mouse + barra de progresso
 * - fachada leve: o iframe do YouTube só é criado ao clicar em "play"
 */
export function initReels() {
  const root = $('[data-reels]');
  if (!root) return;

  const track = $('[data-reels-track]', root);
  const prev = $('[data-reels-prev]', root);
  const next = $('[data-reels-next]', root);
  const progress = $('[data-reels-progress]', root);

  /* ---------- Navegação ---------- */
  const step = () => {
    const card = $('.reel', track);
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card ? card.offsetWidth + gap : track.clientWidth * 0.8;
  };

  prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));

  const update = rafThrottle(() => {
    const max = track.scrollWidth - track.clientWidth;
    const ratio = max > 0 ? (track.scrollLeft + track.clientWidth) / track.scrollWidth : 1;
    progress?.style.setProperty('--progress', ratio.toFixed(3));
    if (prev) prev.disabled = track.scrollLeft <= 4;
    if (next) next.disabled = track.scrollLeft >= max - 4;
  });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();

  /* ---------- Arrastar com o mouse ---------- */
  let dragStartX = 0;
  let dragStartScroll = 0;
  let dragging = false;
  let moved = false;

  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragging = true;
    moved = false;
    dragStartX = event.clientX;
    dragStartScroll = track.scrollLeft;
  });

  window.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - dragStartX;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      track.classList.add('is-dragging');
    }
    if (moved) track.scrollLeft = dragStartScroll - dx;
  });

  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    if (moved) {
      track.classList.remove('is-dragging');
      // reencaixa no card mais próximo
      const s = step();
      track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
    }
  });

  // impede o clique acidental ao final de um arraste
  track.addEventListener('click', (event) => {
    if (moved) {
      event.preventDefault();
      event.stopPropagation();
      moved = false;
    }
  }, true);

  /* ---------- Fachada leve do YouTube ---------- */
  let playing = null; // { reel, button }

  const restore = () => {
    if (!playing) return;
    playing.reel.replaceChildren(playing.button);
    playing = null;
  };

  $$('[data-video-id]', track).forEach((button) => {
    const thumb = $('img', button);
    thumb?.addEventListener('error', () => thumb.remove(), { once: true });

    button.addEventListener('click', () => {
      restore();
      const id = button.dataset.videoId;
      const reel = button.closest('.reel');
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
      iframe.title = button.getAttribute('aria-label').replace('Reproduzir', 'Rhaony Nogueira —');
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      reel.replaceChildren(iframe);
      iframe.focus();
      playing = { reel, button };
    });
  });
}
