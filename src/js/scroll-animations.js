import { animate, createTimeline, onScroll, stagger, utils } from 'animejs';
import { ms, reducedMotion } from './motion.js';

const root = document.documentElement;

/** Where a trigger animation starts: the element's top reaches 85% down the viewport. */
const ENTER = '85% top';

/**
 * Play once when the target scrolls into view.
 * sync: 'play' lets it finish even if the target leaves again (the default
 * 'play pause' freezes it half-way on a fast scroll). A section the page jumps
 * straight past plays when it is next scrolled into view.
 */
const onEnter = (target, enter = ENTER) => onScroll({ target, enter, repeat: false, sync: 'play' });

/** Progress tied to scroll while the target crosses the viewport. */
const whileVisible = (target) => onScroll({ target, enter: 'bottom top', leave: 'top bottom', sync: true });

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

/**
 * Header (runs with reduced motion too, with zero durations)
 * - Transparent over the hero; once the hero scrolls away, a solid background
 *   fades in and the logo shrinks.
 * - The underline slides to the nav link of the section in view.
 */
export function initHeader() {
  const header = document.querySelector('[data-header]');
  const hero = document.querySelector('[data-hero]');
  if (!header || !hero) return;

  const bg = header.querySelector('[data-header-bg]');
  const logo = header.querySelector('[data-header-logo]');
  const nav = header.querySelector('[data-nav]');
  const underline = header.querySelector('[data-nav-underline]');

  const pastHero = () => hero.getBoundingClientRect().bottom <= header.offsetHeight + 1;
  let solid = pastHero();
  utils.set(bg, { opacity: solid ? 1 : 0 });
  utils.set(logo, { scale: solid ? 0.78 : 1 });

  // The callbacks only say "something may have changed"; the hero's real position decides.
  // The observer covers the whole page rather than just the hero: an observer on the hero
  // alone never fires when a nav link jumps straight from the top to a section below it.
  const update = () => {
    if (pastHero() === solid) return;
    solid = !solid;
    animate(bg, { opacity: solid ? 1 : 0, duration: ms(500), ease: 'outQuart' });
    animate(logo, { scale: solid ? 0.78 : 1, duration: ms(600), ease: 'outExpo' });
  };

  onScroll({
    target: document.body,
    // 1px past both ends, so every reachable scroll position (0 and the very bottom included) is "in view"
    enter: 'top+=1 top',
    leave: 'bottom-=1 bottom',
    onEnter: update,
    onUpdate: update,
    onLeave: update,
    onResize: update,
  });

  let current = null;
  const moveUnderline = (id) => {
    const link = id && nav.querySelector(`[data-nav-link="${id}"]`);
    nav.querySelectorAll('[data-nav-link]').forEach((a) => a.removeAttribute('aria-current'));
    if (!link) {
      animate(underline, { opacity: 0, duration: ms(300), ease: 'outQuart' });
      return;
    }
    link.setAttribute('aria-current', 'location');
    animate(underline, {
      opacity: 1,
      translateX: link.offsetLeft,
      scaleX: link.offsetWidth / 100,
      duration: ms(600),
      ease: 'outExpo',
    });
  };

  // A section is "in view" while it crosses the middle of the viewport.
  document.querySelectorAll('[data-section]').forEach((section) => {
    onScroll({
      target: section,
      enter: 'center top',
      leave: 'center bottom',
      onEnter: () => { current = section.id; moveUnderline(current); },
      onLeave: () => { if (current === section.id) { current = null; moveUnderline(null); } },
    });
  });
}

/** Section headings: the text reveals through a clip mask, then the rule draws across. */
export function initHeadings() {
  document.querySelectorAll('[data-heading]').forEach((heading) => {
    const text = heading.querySelector('[data-heading-text]');
    const rule = heading.querySelector('[data-heading-rule]');

    utils.set(text, { clipPath: 'inset(-20% 100% -20% 0%)' });
    utils.set(rule, { scaleX: 0 });

    createTimeline({ autoplay: onEnter(heading) })
      .add(text, { clipPath: 'inset(-20% 0% -20% 0%)', duration: 900, ease: 'outExpo' })
      .add(rule, { scaleX: 1, duration: 900, ease: 'outQuart' }, '-=600');
  });
}

/** Work: tiles fade up in a grid stagger from the centre; each image drifts with scroll. */
export function initWork() {
  const grid = document.querySelector('[data-work-grid]');
  if (!grid) return;

  const tiles = [...grid.querySelectorAll('[data-work-tile]')];
  const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;

  utils.set(tiles, { opacity: 0, translateY: '2rem' });
  animate(tiles, {
    opacity: 1,
    translateY: '0rem',
    duration: 800,
    ease: 'outQuart',
    delay: stagger(90, { grid: [cols, Math.ceil(tiles.length / cols)], from: 'center' }),
    autoplay: onEnter(grid, '80% top'),
  });

  tiles.forEach((tile) => {
    const drift = tile.querySelector('[data-work-drift]');
    animate(drift, { translateY: { from: '-5%', to: '5%' }, ease: 'linear', autoplay: whileVisible(tile) });
  });
}

/** About: portrait and copy slide in from opposite sides; "20+ years" counts up. */
export function initAbout() {
  const portrait = document.querySelector('[data-about-portrait]');
  const copy = document.querySelector('[data-about-copy]');
  const count = document.querySelector('[data-count]');
  if (!portrait || !copy) return;

  utils.set(portrait, { opacity: 0, translateX: '-12%' });
  utils.set(copy, { opacity: 0, translateX: '12%' });

  const tl = createTimeline({ defaults: { duration: 900, ease: 'outExpo' }, autoplay: onEnter(portrait.parentElement) })
    .add(portrait, { opacity: 1, translateX: '0%' })
    .add(copy, { opacity: 1, translateX: '0%' }, '<<+=120');

  if (count) {
    const target = Number(count.dataset.count);
    const n = { value: 0 };
    count.textContent = '0';
    tl.add(n, {
      value: target,
      duration: 900,
      ease: 'outQuart',
      onUpdate: () => { count.textContent = String(Math.round(n.value)); },
    }, '<<+=300');
  }
}

/** Booking: fields cascade in one by one. */
export function initBooking() {
  const form = document.querySelector('[data-booking-form]');
  if (!form) return;

  const fields = form.querySelectorAll('[data-field]');
  utils.set(fields, { opacity: 0, translateY: '1.25rem' });
  animate(fields, {
    opacity: 1,
    translateY: '0rem',
    duration: 700,
    ease: 'outQuart',
    delay: stagger(80),
    autoplay: onEnter(form),
  });
}

/** Contact: the three blocks rise in sequence. */
export function initContact() {
  const blocks = document.querySelectorAll('[data-contact-block]');
  if (!blocks.length) return;

  utils.set(blocks, { opacity: 0, translateY: '1.5rem' });
  animate(blocks, {
    opacity: 1,
    translateY: '0rem',
    duration: 800,
    ease: 'outQuart',
    delay: stagger(120),
    autoplay: onEnter(blocks[0].parentElement),
  });
}

/** Thin red bar along the top that fills with page scroll. */
export function initProgress() {
  const bar = document.querySelector('[data-progress]');
  if (!bar) return;

  animate(bar, {
    scaleX: { from: 0, to: 1 },
    ease: 'linear',
    autoplay: onScroll({ target: document.body, enter: 'top top', leave: 'bottom bottom', sync: true }),
  });
}

export function initScrollAnimations() {
  initHeader();

  if (reducedMotion || !root.classList.contains('is-animated')) return;

  initHero();
  initHeadings();
  initWork();
  initAbout();
  initBooking();
  initContact();
  initProgress();

  root.classList.add('motion-ready');
}
