// Mobile menu: toggle, Escape closes and returns focus to the button.
const btn = document.querySelector('.menu-toggle');
const nav = document.getElementById('main-nav');
const set = (open) => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); };
btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
});
