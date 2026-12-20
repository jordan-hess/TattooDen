import { animate, createTimeline, stagger, utils } from 'animejs';
import { ms } from './motion.js';

/**
 * Full-screen mobile menu.
 * Opens with the panel revealed from the top and the links rising in a stagger.
 * While open: the page behind is inert and doesn't scroll, Escape closes it,
 * and focus returns to the menu button on close.
 */
export function initMenu() {
  const button = document.querySelector('[data-menu-toggle]');
  const panel = document.querySelector('[data-menu]');
  if (!button || !panel) return;

  const icon = button.querySelector('[data-menu-icon]');
  const links = panel.querySelectorAll('[data-menu-link]');
  const foot = panel.querySelector('[data-menu-foot]');
  const behind = document.querySelectorAll('main, footer');
  const desktop = window.matchMedia('(min-width: 48rem)');
  let isOpen = false;

  const setOpenState = (open) => {
    isOpen = open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    icon.setAttribute('href', open ? '#i-x' : '#i-menu');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    behind.forEach((el) => { el.inert = open; });
  };

  function open() {
    setOpenState(true);
    panel.hidden = false;
    utils.set(panel, { clipPath: 'inset(0% 0% 100% 0%)' });
    utils.set(links, { translateY: '110%' });
    utils.set(foot, { opacity: 0 });

    createTimeline({ defaults: { ease: 'outExpo' } })
      .add(panel, { clipPath: 'inset(0% 0% 0% 0%)', duration: ms(600) })
      .add(links, { translateY: '0%', duration: ms(700), delay: stagger(ms(60)) }, ms(250))
      .add(foot, { opacity: 1, duration: ms(500), ease: 'outQuart' }, '-=400');

    links[0]?.focus();
  }

  function close({ returnFocus = true } = {}) {
    if (!isOpen) return;
    setOpenState(false);
    animate(panel, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: ms(450),
      ease: 'outQuart',
      onComplete: () => { if (!isOpen) panel.hidden = true; },
    });
    if (returnFocus) button.focus();
  }

  button.addEventListener('click', () => (isOpen ? close() : open()));
  links.forEach((link) => link.addEventListener('click', () => close({ returnFocus: false })));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen) close(); });
  desktop.addEventListener('change', (e) => { if (e.matches && isOpen) { close({ returnFocus: false }); panel.hidden = true; } });
}
