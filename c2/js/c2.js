/* Saterra Energies — Homepage C2 interactions.
   Content is fully visible without JS or GSAP; motion is layered on top. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const desktop = () => window.matchMedia('(min-width: 961px)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, ...(window.Flip ? [Flip] : []));

  /* ---------- Nav: scrolled state + mobile menu ---------- */
  const nav = $('[data-nav]');
  const toggle = $('.nav__toggle');
  const menu = $('#menu');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && hasGsap && !reduce) {
      gsap.fromTo($$('.menu__links li, .menu__sectors a, .menu > .eyebrow, .menu > .btn', menu),
        { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .04, ease: 'expo.out' });
    }
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });
  window.matchMedia('(min-width: 961px)').addEventListener('change', e => e.matches && setMenu(false));

  /* ---------- Mobile sticky CTA: show after hero, hide over the enquiry section ---------- */
  const sticky = $('[data-sticky-cta]');
  const hero = $('[data-hero]');
  const contact = $('#contact');
  if ('IntersectionObserver' in window) {
    let pastHero = false, atContact = false;
    const update = () => sticky.classList.toggle('is-on', pastHero && !atContact);
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; update(); }, { threshold: 0.1 }).observe(hero);
    new IntersectionObserver(([e]) => { atContact = e.isIntersecting; update(); }, { threshold: 0.15 }).observe(contact);
  }

  /* ---------- Cursor bubble ---------- */
  const cursor = $('.cursor');
  if (fine && cursor) {
    const label = $('.cursor__label', cursor);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    window.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      cursor.style.translate = `${cx}px ${cy}px`;
      requestAnimationFrame(loop);
    };
    loop();
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor; cursor.classList.add('is-on'); });
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('[data-magnetic]').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.25;
        const dy = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Split text helpers ---------- */
  const splitWords = (el, wrapInner) => {
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = 'w';
            if (wrapInner) { const i = document.createElement('span'); i.textContent = part; w.appendChild(i); }
            else w.textContent = part;
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
      });
    };
    walk(el);
    return $$('.w', el);
  };

  /* ---------- Accordion (sector explorer) ---------- */
  const SECTORS = {
    oil: { no: '01', hotspots: [['Wellsite support', 14, 24], ['Pipeline integrity', 52, 48], ['Product storage', 22, 74]] },
    energy: { no: '02', hotspots: [['Grid connections', 18, 30], ['Substations', 56, 52], ['Solar & storage', 26, 76]] },
    industrial: { no: '03', hotspots: [['Plant construction', 16, 26], ['Heavy lift', 58, 44], ['Materials supply', 24, 72]] }
  };
  const accs = $$('.acc');
  accs.forEach(acc => {
    const body = $('.acc__body', acc);
    const inner = document.createElement('div');
    inner.className = 'acc__inner';
    while (body.firstChild) inner.appendChild(body.firstChild);
    body.appendChild(inner);
  });
  const hotspots = $('[data-hotspots]');
  const count = $('[data-sector-count]');
  const renderHotspots = key => {
    hotspots.innerHTML = SECTORS[key].hotspots.map(([t, x, y]) =>
      `<span class="hotspot" style="left:${x}%;top:${y}%"><span class="tag">${t}</span></span>`).join('');
    if (hasGsap && !reduce) gsap.from($$('.hotspot', hotspots), { opacity: 0, y: 12, duration: .6, stagger: .1, delay: .35, ease: 'expo.out' });
  };
  const openSector = key => {
    accs.forEach(acc => {
      const on = acc.dataset.key === key;
      acc.classList.toggle('is-open', on);
      $('.acc__head', acc).setAttribute('aria-expanded', String(on));
    });
    $$('.sv-img').forEach(img => img.classList.toggle('is-active', img.dataset.key === key));
    count.textContent = `${SECTORS[key].no} / 03`;
    renderHotspots(key);
  };
  accs.forEach(acc => $('.acc__head', acc).addEventListener('click', () => openSector(acc.dataset.key)));
  $$('[data-sector-link]').forEach(a => a.addEventListener('click', () => openSector(a.dataset.sectorLink)));
  renderHotspots('oil');

  /* ---------- Bento filters (FLIP) ---------- */
  const bento = $('[data-bento]');
  const tiles = $$('.tile', bento);
  const chips = $$('[data-filter]');
  chips.forEach(chip => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    chips.forEach(c => { const on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
    const animate = hasGsap && window.Flip && !reduce;
    if (animate) {
      // start every click from a clean slate: stop running flips/reveals and drop their inline styles
      gsap.killTweensOf(tiles);
      gsap.set(tiles, { clearProps: 'opacity,transform,width,height,top,left,position' });
    }
    const state = animate ? Flip.getState(tiles) : null;
    tiles.forEach(t => {
      const s = t.dataset.sectors.split(' ');
      t.classList.toggle('is-hidden', !(f === 'all' || s.includes('all') || s.includes(f)));
    });
    if (state) {
      Flip.from(state, {
        duration: .7, ease: 'expo.inOut', scale: true,
        onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .6, ease: 'expo.out', clearProps: 'opacity,transform' }),
        onComplete: () => gsap.set(tiles, { clearProps: 'transform' })
      });
    }
    if (hasGsap) ScrollTrigger.refresh();
  }));

  /* ---------- Services carousel: drag, arrows, progress ---------- */
  const car = $('[data-carousel]');
  const bar = $('[data-car-progress]');
  const counter = $('[data-car-count]');
  const cards = $$('.svc', car);
  const updateCar = () => {
    const max = car.scrollWidth - car.clientWidth;
    const p = max > 0 ? car.scrollLeft / max : 0;
    bar.style.width = `${Math.max(16, p * 100)}%`;
    const step = cards[0].offsetWidth + 24;
    const i = Math.min(cards.length, Math.round(car.scrollLeft / step) + 1);
    counter.textContent = `${String(i).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  };
  car.addEventListener('scroll', updateCar, { passive: true });
  updateCar();
  const step = dir => car.scrollBy({ left: dir * (cards[0].offsetWidth + 24), behavior: reduce ? 'auto' : 'smooth' });
  $('[data-car-prev]').addEventListener('click', () => step(-1));
  $('[data-car-next]').addEventListener('click', () => step(1));
  car.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  if (fine) {
    let down = false, startX = 0, startLeft = 0, moved = false;
    car.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; startX = e.clientX; startLeft = car.scrollLeft; });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !moved) { moved = true; car.classList.add('is-dragging'); }
      if (moved) car.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return; down = false;
      if (moved) {
        car.classList.remove('is-dragging');
        const s = cards[0].offsetWidth + 24;
        car.scrollTo({ left: Math.round(car.scrollLeft / s) * s, behavior: 'smooth' });
      }
    });
    car.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  /* ---------- HSSE flip cards (tap / keyboard) ---------- */
  $$('.flip').forEach(card => card.addEventListener('click', () => {
    card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
  }));

  /* ---------- Enquiry: chips + mailto ---------- */
  const form = $('[data-enquiry]');
  const note = $('[data-enquiry-note]');
  $$('.chips--wrap .chip', form).forEach(c => c.addEventListener('click', () => c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'))));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#email', form);
    if (!email.checkValidity()) {
      note.textContent = 'Please enter a valid work email.';
      note.classList.add('is-error');
      email.focus();
      return;
    }
    const picked = $$('.chips--wrap .chip[aria-pressed="true"]', form).map(c => c.textContent.trim());
    const subject = `Project enquiry${picked.length ? ': ' + picked.join(', ') : ''}`;
    const body = `Hello Saterra,\n\nI'd like to talk about a project.\n\nServices: ${picked.join(', ') || 'Not sure yet'}\nMy email: ${email.value}\n`;
    note.classList.remove('is-error');
    note.textContent = 'Opening your email app…';
    window.location.href = `mailto:info@saterraenergies.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Numbers (count up) ---------- */
  const counters = $$('[data-count]');

  /* ---------- HSSE lit line ---------- */
  const lit = $('[data-lit]');
  const litWords = splitWords(lit, false);

  /* ======================================================================
     GSAP motion (skipped for reduced motion or if GSAP failed to load)
     ====================================================================== */
  if (!hasGsap || reduce) { litWords.forEach(w => (w.style.opacity = 1)); return; }

  // Hero intro: words rise, streak draws, cards settle
  const title = $('[data-split]');
  const words = splitWords(title, true).map(w => w.firstChild);
  const streak = $$('.hero__streak path');
  // non-scaling-stroke means dashes are in screen px, so scale the length to the rendered width
  const streakScale = streak.length ? streak[0].ownerSVGElement.getBoundingClientRect().width / 1540 : 1;
  streak.forEach(p => { const L = Math.ceil(p.getTotalLength() * Math.max(1, streakScale)) + 40; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .from(words, { yPercent: 110, duration: 1.1, stagger: .06 })
    .from('.hero__sub, .hero__actions', { y: 24, opacity: 0, duration: .9, stagger: .1 }, '-=.7')
    .to(streak, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', onComplete: () => streak.forEach(p => { p.style.strokeDasharray = 'none'; }) }, '-=1')
    .from('.hero__collage .float', { opacity: 0, scale: .9, duration: 1.2, stagger: { each: .08, from: 'random' } }, '-=1.6')
    .from('.sector-card', { y: 48, opacity: 0, duration: 1, stagger: .1, clearProps: 'transform,opacity' }, '-=1.4');

  // Hero parallax on scroll (desktop) + mouse drift
  const mm = gsap.matchMedia();
  mm.add('(min-width: 961px)', () => {
    $$('.hero__collage .float').forEach(el => {
      const d = parseFloat(el.dataset.depth || .2);
      gsap.to(el, { y: -d * 520, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    });
    gsap.to('.hero__content', { y: 120, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    if (fine) {
      const movers = $$('.hero__collage .float').map(el => {
        const d = parseFloat(el.dataset.depth || .2);
        const inner = $('.float__in', el);
        return { d, x: gsap.quickTo(inner, 'x', { duration: .9, ease: 'power3' }), y: gsap.quickTo(inner, 'y', { duration: .9, ease: 'power3' }) };
      });
      const onMove = e => {
        const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
        movers.forEach(m => { m.x(-nx * m.d * 60); m.y(-ny * m.d * 60); });
      };
      hero.addEventListener('pointermove', onMove);
      return () => hero.removeEventListener('pointermove', onMove);
    }
  });

  // Marquee bands: opposite directions, speed up with scroll velocity
  const marquees = $$('[data-marquee]').map(track => {
    const dir = Number(track.dataset.marquee);
    const tw = gsap.fromTo(track, { xPercent: dir > 0 ? -50 : 0 }, { xPercent: dir > 0 ? 0 : -50, duration: 28, ease: 'none', repeat: -1 });
    return tw;
  });
  ScrollTrigger.create({
    onUpdate: self => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5);
      marquees.forEach(tw => gsap.to(tw, { timeScale: boost, duration: .2, overwrite: true, onComplete: () => gsap.to(tw, { timeScale: 1, duration: 1.2 }) }));
    }
  });

  // Section reveals
  gsap.utils.toArray('[data-reveal]').forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  ScrollTrigger.batch('.tile', { start: 'top 90%', once: true, onEnter: els => gsap.from(els, { y: 60, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out' }) });
  ScrollTrigger.batch('.svc', { start: 'top 92%', once: true, onEnter: els => gsap.from(els, { x: 80, opacity: 0, duration: 1, stagger: .07, ease: 'expo.out' }) });
  gsap.from('.sectors__visual', { clipPath: 'inset(12% 12% 12% 12% round 26px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.sectors__visual', start: 'top 80%' } });
  gsap.from('.flip', { y: 50, opacity: 0, duration: .9, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.flips', start: 'top 88%' } });
  gsap.from('.enquiry', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.enquiry', start: 'top 85%' } });

  // Count-up
  counters.forEach(el => {
    const end = Number(el.dataset.count);
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true }, onUpdate: () => (el.textContent = Math.round(o.v)) });
  });

  // HSSE line lights up word by word
  gsap.to(litWords, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: lit, start: 'top 75%', end: 'bottom 40%', scrub: true } });
  gsap.to('[data-parallax]', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hsse', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Footer wordmark slides in
  gsap.from('.footer__mark', { xPercent: -8, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
