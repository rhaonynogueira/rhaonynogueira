import { $, $$ } from './utils.js';

/**
 * Lightbox da galeria "Ao vivo" usando <dialog> nativo.
 * Navegação por setas do teclado, botões e gesto de arrastar (swipe).
 */
export function initGallery() {
  const gallery = $('[data-gallery]');
  const dialog = $('[data-lightbox]');
  if (!gallery || !dialog) return;

  const triggers = $$('button', gallery);
  const img = $('[data-lightbox-img]', dialog);
  const caption = $('[data-lightbox-caption]', dialog);
  const count = $('[data-lightbox-count]', dialog);
  const prevBtn = $('[data-lightbox-prev]', dialog);
  const nextBtn = $('[data-lightbox-next]', dialog);
  let index = 0;
  let lastTrigger = null;

  const show = (i) => {
    index = (i + triggers.length) % triggers.length;
    const source = $('img', triggers[index]);
    img.src = source.currentSrc || source.src;
    img.alt = source.alt;
    caption.textContent = source.alt;
    count.textContent = `${index + 1} / ${triggers.length}`;
    // reinicia a animação de entrada
    img.style.animation = 'none';
    void img.offsetHeight;
    img.style.animation = '';
  };

  const open = (i, trigger) => {
    lastTrigger = trigger;
    show(i);
    dialog.showModal();
    document.body.classList.add('is-locked');
  };

  const close = () => dialog.close();

  triggers.forEach((trigger, i) => trigger.addEventListener('click', () => open(i, trigger)));
  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));
  $('[data-lightbox-close]', dialog).addEventListener('click', close);

  dialog.addEventListener('close', () => {
    document.body.classList.remove('is-locked');
    lastTrigger?.focus();
  });

  // Fecha ao clicar fora da imagem/controles
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('img, button')) return;
    close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });

  // Swipe
  let startX = null;
  dialog.addEventListener('pointerdown', (event) => { startX = event.clientX; });
  dialog.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
}
