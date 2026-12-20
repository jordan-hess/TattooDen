import { animate, utils } from 'animejs';
import { ms } from './motion.js';

/**
 * Gallery lightbox on a native <dialog> (focus trapping, Escape and focus
 * return come from the browser). Arrow keys and the side buttons step through
 * the work; clicking outside the image closes it.
 */
export function initLightbox() {
  const dialog = document.querySelector('[data-lightbox]');
  const openers = [...document.querySelectorAll('[data-lightbox-open]')];
  if (!dialog || !openers.length) return;

  const img = dialog.querySelector('[data-lightbox-img]');
  const title = dialog.querySelector('[data-lightbox-title]');
  const place = dialog.querySelector('[data-lightbox-place]');
  const count = dialog.querySelector('[data-lightbox-count]');

  const items = openers.map((btn) => {
    const thumb = btn.querySelector('img');
    const [t, p] = btn.closest('figure').querySelectorAll('figcaption > span');
    return { src: thumb.currentSrc || thumb.src, alt: thumb.alt, title: t?.textContent ?? '', place: p?.textContent ?? '' };
  });
  let index = 0;

  const render = () => {
    const item = items[index];
    img.src = item.src;
    img.alt = item.alt;
    title.textContent = item.title;
    place.textContent = item.place;
    count.textContent = `${index + 1} of ${items.length}`;
  };

  const step = (delta) => {
    index = (index + delta + items.length) % items.length;
    animate(img, {
      opacity: 0,
      duration: ms(140),
      ease: 'outQuart',
      onComplete: () => {
        render();
        utils.set(img, { translateX: `${delta * 1.5}rem` });
        animate(img, { opacity: 1, translateX: '0rem', duration: ms(450), ease: 'outExpo' });
      },
    });
  };

  const open = (i) => {
    index = i;
    render();
    dialog.showModal();
    utils.set(dialog, { opacity: 0 });
    utils.set(img, { opacity: 0, scale: 0.96 });
    animate(dialog, { opacity: 1, duration: ms(300), ease: 'outQuart' });
    animate(img, { opacity: 1, scale: 1, duration: ms(600), ease: 'outExpo', delay: ms(80) });
  };

  const close = () => {
    animate(dialog, { opacity: 0, duration: ms(220), ease: 'outQuart', onComplete: () => dialog.close() });
  };

  openers.forEach((btn, i) => btn.addEventListener('click', () => open(i)));
  dialog.querySelector('[data-lightbox-prev]').addEventListener('click', () => step(-1));
  dialog.querySelector('[data-lightbox-next]').addEventListener('click', () => step(1));
  dialog.querySelector('[data-lightbox-close]').addEventListener('click', close);

  // Escape: animate out instead of the browser's instant close.
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  // A click on the empty area around the image closes the viewer.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.matches('[data-lightbox-inner]')) close();
  });
}
