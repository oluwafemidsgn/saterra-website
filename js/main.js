(() => {
  // Mobile nav
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const setNavHeight = () => document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px');
  setNavHeight();
  window.addEventListener('resize', setNavHeight);

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.querySelector('use').setAttribute('href', '#i-menu');
    document.body.style.overflow = '';
  };
  toggle.addEventListener('click', () => {
    if (nav.classList.contains('is-open')) return closeMenu();
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.querySelector('use').setAttribute('href', '#i-x');
    document.body.style.overflow = 'hidden';
    nav.scrollIntoView({ block: 'start' });
  });
  nav.querySelectorAll('.nav__menu a').forEach(a => a.addEventListener('click', closeMenu));
  window.matchMedia('(min-width: 1101px)').addEventListener('change', e => e.matches && closeMenu());

  // Pillar carousel arrows
  const track = document.querySelector('[data-pillars]');
  document.querySelectorAll('.why__arrows [data-dir]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = track.querySelector('.pillar');
      const step = card.offsetWidth + 20;
      if (track.scrollWidth > track.clientWidth) {
        track.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
      }
    });
  });

  // Reveal on scroll
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) return items.forEach(el => el.classList.add('is-visible'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  items.forEach(el => io.observe(el));
})();
