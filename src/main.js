import '@fontsource-variable/grenze-gotisch';
import '@fontsource-variable/archivo';
import './styles/main.css';
import { initScrollAnimations } from './js/scroll-animations.js';

initScrollAnimations();

// Placeholder kept from v1; replaced by the anime.js mobile menu in phase 4.
document.querySelector('[data-menu-toggle]')?.addEventListener('click', () => {
  alert('Mobile menu would open here');
});
