import { animate, createTimeline, onScroll, stagger, utils } from 'animejs';

const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Wrap each character of an element in a span so it can be animated on its own. */
function splitChars(el) {
  const text = el.textContent;
  el.textContent = '';
  return [...text].map((ch) => {
    const span = document.createElement('span');
    span.className = 'hero-char';
    span.textContent = ch;
    el.append(span);
    return span;
  });
}

/**
 * Hero
 * - Load: letters rise out of their line clip one by one, then the red colour
 *   pass lands out of register, then tagline, button and facts follow.
 * - Scroll (synced): the wordmark scales up and fades, the smoke moves slower
 *   than the page.
 */
export function initHero() {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;

  const lines = hero.querySelectorAll('[data-hero-line]');
  const chars = [...lines].flatMap(splitChars);
  const ink = hero.querySelector('[data-hero-ink]');
  const wordmark = hero.querySelector('[data-hero-wordmark]');
  const bg = hero.querySelector('[data-hero-bg]');
  const after = hero.querySelectorAll('[data-hero-after]');

  // Starting state, set before .motion-ready lifts the CSS fail-safe.
  utils.set(chars, { translateY: '105%' });
  utils.set(ink, { opacity: 0, translateX: '0em', translateY: '0em' });
  utils.set(after, { opacity: 0, translateY: '1rem' });

  createTimeline({ defaults: { ease: 'outExpo' } })
    .add(chars, { translateY: '0%', duration: 900, delay: stagger(55) })
    .add(ink, { opacity: 1, translateX: '0.028em', translateY: '0.022em', duration: 700, ease: 'outQuart' }, '-=450')
    .add(after, { opacity: 1, translateY: '0rem', duration: 700, delay: stagger(90), ease: 'outQuart' }, '-=500');

  // Progress 0 at the top of the page, 1 once the hero has scrolled away.
  const heroScroll = () => onScroll({ target: hero, enter: 'top top', leave: 'top bottom', sync: true });

  animate(wordmark, { scale: 1.08, opacity: 0, ease: 'linear', autoplay: heroScroll() });
  animate(bg, { translateY: '22%', ease: 'linear', autoplay: heroScroll() });
}

export function initScrollAnimations() {
  if (reducedMotion.matches || !root.classList.contains('is-animated')) return;

  initHero();
  // Phase 3: initHeader(), initHeadings(), initWork(), initAbout(), initBooking(), initContact(), initProgress()

  root.classList.add('motion-ready');
}
