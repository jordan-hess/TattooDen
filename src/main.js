import '@fontsource-variable/grenze-gotisch';
import '@fontsource-variable/archivo';
import './styles/main.css';
import { initScrollAnimations } from './js/scroll-animations.js';
import { initBookingForm } from './js/booking.js';
import { initMenu } from './js/menu.js';
import { initLightbox } from './js/lightbox.js';

/** Mark today's row in the hours list, using the studio's time zone. */
function highlightToday() {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Africa/Johannesburg' }).format(new Date());
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(weekday);
  document.querySelector(`[data-hours] [data-day="${day}"]`)?.setAttribute('aria-current', 'date');
}

highlightToday();
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
initScrollAnimations();
initMenu();
initLightbox();
initBookingForm();
