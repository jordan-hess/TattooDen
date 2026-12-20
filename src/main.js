import '@fontsource-variable/grenze-gotisch';
import '@fontsource-variable/archivo';
import './styles/main.css';
import { initScrollAnimations } from './js/scroll-animations.js';

/** Mark today's row in the hours list, using the studio's time zone. */
function highlightToday() {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Africa/Johannesburg' }).format(new Date());
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(weekday);
  document.querySelector(`[data-hours] [data-day="${day}"]`)?.setAttribute('aria-current', 'date');
}

highlightToday();
initScrollAnimations();

// Placeholder kept from v1; replaced by the anime.js mobile menu in phase 4.
document.querySelector('[data-menu-toggle]')?.addEventListener('click', () => {
  alert('Mobile menu would open here');
});
