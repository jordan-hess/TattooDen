import { animate, createTimeline, stagger, utils } from 'animejs';
import { ms, reducedMotion } from './motion.js';

const MAX_FILES = 3;
const MAX_BYTES = 8 * 1024 * 1024; // Netlify Forms accepts up to 8 MB per submission
const WHATSAPP = 'https://wa.me/27733734681';

const formatSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/**
 * Booking form, sent to Netlify Forms without leaving the page.
 * - Reference images: one picker, checked for count and size, sent as reference-1..3.
 * - The submit button pulses once, the first time every required field is filled.
 * - On success the form animates out and a thank-you message with a WhatsApp link animates in.
 */
export function initBookingForm() {
  const form = document.querySelector('[data-booking-form]');
  const sent = document.querySelector('[data-booking-sent]');
  if (!form || !sent) return;

  const submit = form.querySelector('[data-submit]');
  const formError = form.querySelector('[data-form-error]');
  const picker = form.querySelector('[data-ref-picker]');
  const refList = form.querySelector('[data-ref-list]');
  const refError = form.querySelector('[data-ref-error]');

  // Reference images
  picker.addEventListener('change', () => {
    const files = [...picker.files];
    const total = files.reduce((sum, f) => sum + f.size, 0);
    refList.replaceChildren(...files.map((f) => {
      const li = document.createElement('li');
      li.textContent = `${f.name} (${formatSize(f.size)})`;
      return li;
    }));

    let message = '';
    if (files.length > MAX_FILES) message = `You chose ${files.length} images. Choose up to ${MAX_FILES}.`;
    else if (total > MAX_BYTES) message = `These images add up to ${formatSize(total)}. Choose smaller images, up to 8 MB in total.`;
    refError.textContent = message;
    picker.setCustomValidity(message);
  });

  // One pulse when the form first becomes complete
  let pulsed = false;
  const maybePulse = () => {
    if (pulsed || reducedMotion || !form.checkValidity()) return;
    pulsed = true;
    animate(submit, { scale: [1, 1.07, 1], duration: 700, ease: 'outQuart' });
  };
  form.addEventListener('input', maybePulse);
  form.addEventListener('change', maybePulse);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';

    const data = new FormData(form);
    ['reference-1', 'reference-2', 'reference-3'].forEach((name) => data.delete(name));
    [...picker.files].slice(0, MAX_FILES).forEach((file, i) => data.append(`reference-${i + 1}`, file));

    submit.disabled = true;
    submit.textContent = 'Sending…';

    try {
      const response = await fetch('/', { method: 'POST', body: data });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      showSent(String(data.get('name') || '').trim().split(/\s+/)[0]);
    } catch {
      formError.textContent = "Your request didn't send. Check your connection and try again, or WhatsApp me on 073 373 4681.";
      submit.disabled = false;
      submit.textContent = 'Send request';
    }
  });

  function showSent(firstName) {
    sent.querySelector('[data-sent-name]').textContent = firstName ? `, ${firstName}` : '';
    const text = `Hi Denny, it's ${firstName || 'me'}. I just sent you a booking request from your website.`;
    sent.querySelector('[data-sent-whatsapp]').href = `${WHATSAPP}?text=${encodeURIComponent(text)}`;

    const parts = sent.querySelectorAll('[data-sent-part]');
    animate(form, {
      opacity: 0,
      translateY: '-1rem',
      duration: ms(450),
      ease: 'outQuart',
      onComplete: () => {
        form.hidden = true;
        sent.hidden = false;
        utils.set(parts, { opacity: 0, translateY: '1.5rem' });
        sent.focus({ preventScroll: true });
        sent.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
        createTimeline().add(parts, { opacity: 1, translateY: '0rem', duration: ms(800), ease: 'outExpo', delay: stagger(ms(110)) });
      },
    });
  }
}
