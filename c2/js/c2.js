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
  /* Infinite loop: the six cards are cloned so the row never ends. It drifts on its own,
     pauses on hover / focus / the pause button, can be dragged (mouse or touch) with momentum,
     and the arrows step one card. Without JS it stays a normal sideways-scrolling row. */
  const cards = $$('.svc', car);
  const N = cards.length;
  const track = document.createElement('div');
  track.className = 'carousel__track';
  cards.forEach(c => track.appendChild(c));
  car.appendChild(track);
  car.classList.add('is-loop');
  const pauseBtn = $('[data-car-pause]');
  const wrapEl = $('#services .wrap');

  let step = 0, setW = 0, pad = 0;
  const build = () => {
    $$('.is-clone', track).forEach(c => c.remove());
    const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
    step = cards[0].offsetWidth + gap;
    setW = step * N;
    pad = wrapEl.getBoundingClientRect().left + parseFloat(getComputedStyle(wrapEl).paddingLeft);
    // one set before the visible area + enough to fill the screen + one spare
    const copies = Math.ceil((car.clientWidth + setW * 2) / setW) + 1;
    for (let k = 1; k < copies; k++) cards.forEach(c => {
      const cl = c.cloneNode(true);
      cl.classList.add('is-clone');
      cl.setAttribute('aria-hidden', 'true');
      $$('a, button', cl).forEach(a => (a.tabIndex = -1));
      track.appendChild(cl);
    });
  };
  build();
  let lastW = innerWidth;
  window.addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; build(); } });

  const AUTO = reduce ? 0 : 42;               // px per second
  let x = 0, speed = AUTO, vel = 0, hovering = false, focused = false, paused = reduce, resumeAt = 0;
  let anim = null;                             // arrow step animation
  const mod = v => ((v % setW) + setW) % setW;
  const render = () => {
    const p = mod(x);
    track.style.transform = `translate3d(${(pad - setW - p).toFixed(2)}px,0,0)`;
    bar.style.transform = `translateX(${(p / setW * N * 100).toFixed(2)}%)`;
    const i = Math.floor(p / step + .5) % N + 1;
    counter.textContent = `${String(i).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
  };

  // drag with momentum
  let down = false, moved = false, startX = 0, startPos = 0, lastX = 0, lastT = 0;
  car.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    down = true; moved = false; anim = null; vel = 0;
    startX = lastX = e.clientX; startPos = x; lastT = performance.now();
  });
  window.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) { moved = true; car.classList.add('is-dragging'); }
    if (!moved) return;
    const now = performance.now(), dt = Math.max(1, now - lastT);
    vel = -(e.clientX - lastX) / dt * 1000;
    lastX = e.clientX; lastT = now;
    x = startPos - dx;
  }, { passive: true });
  const endDrag = () => {
    if (!down) return; down = false;
    if (moved) { car.classList.remove('is-dragging'); resumeAt = performance.now() + 1500; }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  car.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

  // arrows / keyboard: ease to the next card edge
  const go = dir => {
    vel = 0;
    const to = (Math.round(x / step) + dir) * step;
    anim = { from: x, to, t0: performance.now(), dur: reduce ? 1 : 650 };
    resumeAt = performance.now() + 3000;
  };
  $('[data-car-prev]').addEventListener('click', () => go(-1));
  $('[data-car-next]').addEventListener('click', () => go(1));
  car.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });

  // pause conditions
  car.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
  car.addEventListener('pointerleave', () => { hovering = false; });
  car.addEventListener('focusin', () => { focused = true; });
  car.addEventListener('focusout', e => { if (!car.contains(e.relatedTarget)) focused = false; });
  const setPaused = v => {
    paused = v;
    pauseBtn.setAttribute('aria-pressed', String(v));
    pauseBtn.setAttribute('aria-label', v ? 'Play services' : 'Pause services');
    pauseBtn.classList.toggle('is-paused', v);
  };
  if (pauseBtn) { setPaused(paused); pauseBtn.addEventListener('click', () => setPaused(!paused)); }

  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(car);

  let prev = performance.now();
  const loop = now => {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    if (visible) {
      if (anim) {
        const t = Math.min(1, (now - anim.t0) / anim.dur);
        x = anim.from + (anim.to - anim.from) * (1 - Math.pow(1 - t, 3));
        if (t >= 1) anim = null;
      } else if (!down) {
        const target = (paused || hovering || focused || now < resumeAt) ? 0 : AUTO;
        speed += (target - speed) * Math.min(1, dt * 3);   // ease in / out of pauses
        vel *= Math.pow(.04, dt);                          // momentum decay
        if (Math.abs(vel) < 2) vel = 0;
        x += (speed + vel) * dt;
      }
      render();
    }
    requestAnimationFrame(loop);
  };
  render();
  requestAnimationFrame(loop);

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
  const streakSvg = $('.hero__streak');
  const streak = $$('.streak-line, .streak-glow', streakSvg);
  const comet = $('.streak-comet', streakSvg);
  const arcPaths = $$('path', streakSvg);
  // non-scaling-stroke means dashes are in screen px, so scale the length to the rendered width
  const screenLen = p => Math.ceil(p.getTotalLength() * Math.max(1, streakSvg.getBoundingClientRect().width / 1540));
  streak.forEach(p => { const L = screenLen(p) + 40; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });

  const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => startComet() });
  intro
    .from(words, { yPercent: 110, duration: 1.1, stagger: .06 })
    .from('.hero__sub, .hero__actions', { y: 24, opacity: 0, duration: .9, stagger: .1 }, '-=.7')
    .to(streak, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', onComplete: () => streak.forEach(p => { p.style.strokeDasharray = 'none'; }) }, '-=1')
    .from('.hero__collage .float', { opacity: 0, scale: .9, duration: 1.2, stagger: { each: .08, from: 'random' } }, '-=1.6')
    .from('.sector-card', { y: 48, opacity: 0, duration: 1, stagger: .1, clearProps: 'transform,opacity' }, '-=1.4');
  // Failsafe: if the browser throttles animation frames (background tab, low-power mode),
  // never leave the hero half-drawn — jump the intro to its finished state.
  setTimeout(() => { if (intro.progress() < 1) intro.progress(1); }, 3200);

  /* ---------- Hero: cursor spotlight + living arc ----------
     The arc's control points lean toward the pointer and lift when it is near;
     with no pointer (touch, idle) it drifts on its own so the hero never feels static. */
  const arc = { x: 0, lift: 0 };          // current
  const arcTo = { x: 0, lift: 0 };        // target
  const spot = { x: 50, y: 45 }, spotTo = { x: 50, y: 45 };
  let lastMove = -1e4;
  const drawArc = () => {
    const c1x = 420 + arc.x * .55, c2x = 1120 + arc.x * .55, y = 10 - arc.lift;
    const d = `M 0 200 C ${c1x.toFixed(1)} ${y.toFixed(1)} ${c2x.toFixed(1)} ${y.toFixed(1)} 1540 200`;
    arcPaths.forEach(p => p.setAttribute('d', d));
  };
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    spotTo.x = px * 100; spotTo.y = py * 100;
    arcTo.x = (px - .5) * 1540 * .5;
    const band = streakSvg.getBoundingClientRect();
    const near = 1 - Math.min(1, Math.abs(e.clientY - band.top) / 260);
    arcTo.lift = near * 46;
    lastMove = performance.now();
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { lastMove = -1e4; });
  gsap.ticker.add(time => {
    if (window.scrollY > hero.offsetHeight) return;      // off-screen: do nothing
    if (performance.now() - lastMove > 2500) {           // idle drift
      spotTo.x = 50 + Math.sin(time * .35) * 22; spotTo.y = 42 + Math.cos(time * .27) * 14;
      arcTo.x = Math.sin(time * .3) * 160; arcTo.lift = 10 + Math.sin(time * .5) * 10;
    }
    const k = .07;
    spot.x += (spotTo.x - spot.x) * k; spot.y += (spotTo.y - spot.y) * k;
    arc.x += (arcTo.x - arc.x) * k; arc.lift += (arcTo.lift - arc.lift) * k;
    hero.style.setProperty('--mx', spot.x.toFixed(2) + '%');
    hero.style.setProperty('--my', spot.y.toFixed(2) + '%');
    drawArc();
  });
  // A bright spark that travels along the arc every few seconds
  let cometTween;
  function startComet() {
    if (cometTween || !comet) return;
    const L = screenLen(comet);
    comet.style.strokeDasharray = `120 ${L + 200}`;
    gsap.set(comet, { opacity: 1 });
    cometTween = gsap.fromTo(comet, { strokeDashoffset: 120 }, { strokeDashoffset: -L, duration: 2.6, ease: 'power1.inOut', repeat: -1, repeatDelay: 1.6 });
  }

  /* ---------- Hero: rotating headline word ---------- */
  const rot = $('[data-rotate]');
  if (rot) {
    const list = rot.dataset.rotate.split('|');
    const box = $('.w', rot), inner = box && box.firstChild;
    let i = 0;
    if (inner) setInterval(() => {
      if (document.hidden || window.scrollY > innerHeight) return;
      i = (i + 1) % list.length;
      const from = box.getBoundingClientRect().width;
      gsap.timeline()
        .to(inner, { yPercent: -110, duration: .45, ease: 'power3.in' })
        .add(() => {
          inner.textContent = list[i];
          box.style.width = 'auto';
          const to = box.getBoundingClientRect().width;
          gsap.fromTo(box, { width: from }, { width: to, duration: .55, ease: 'power3.inOut', clearProps: 'width' });
        })
        .fromTo(inner, { yPercent: 110 }, { yPercent: 0, duration: .6, ease: 'expo.out' });
    }, 3000);
  }

  /* ---------- Hero: sector cards expand, tilt and catch the light ---------- */
  const cardRow = $('.hero__sectors');
  const heroCards = $$('.sector-card', cardRow);
  const setActive = card => {
    heroCards.forEach(c => c.classList.toggle('is-active', c === card));
    cardRow.classList.toggle('has-active', !!card);
  };
  heroCards.forEach(card => {
    const face = $('.float__in', card);
    card.addEventListener('pointerenter', () => setActive(card));
    card.addEventListener('focus', () => setActive(card));
    card.addEventListener('pointermove', e => {
      if (!fine) return;
      const r = face.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      face.style.setProperty('--cx', (x * 100).toFixed(1) + '%');
      face.style.setProperty('--cy', (y * 100).toFixed(1) + '%');
      face.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
      face.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => { face.style.setProperty('--rx', '0deg'); face.style.setProperty('--ry', '0deg'); });
  });
  cardRow.addEventListener('pointerleave', () => setActive(null));
  cardRow.addEventListener('focusout', e => { if (!cardRow.contains(e.relatedTarget)) setActive(null); });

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
  gsap.from(car, { opacity: 0, x: 80, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: car, start: 'top 92%', once: true } });
  gsap.from('.sectors__visual', { clipPath: 'inset(12% 12% 12% 12% round 26px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.sectors__visual', start: 'top 80%' } });
  gsap.from('.flip', { y: 50, opacity: 0, duration: .9, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.flips', start: 'top 88%' } });
  gsap.from('.enquiry', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.enquiry', start: 'top 85%' } });

  // Count-up
  counters.forEach(el => {
    const end = Number(el.dataset.count);
    const o = { v: 0 };
    // failsafe: if animation frames are throttled, still land on the real number
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true, onEnter: () => setTimeout(() => { el.textContent = end; }, 2200) }, onUpdate: () => (el.textContent = Math.round(o.v)) });
  });

  // HSSE line lights up word by word
  gsap.to(litWords, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: lit, start: 'top 75%', end: 'bottom 40%', scrub: true } });
  gsap.to('[data-parallax]', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hsse', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Footer wordmark slides in
  gsap.from('.footer__mark', { xPercent: -8, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
