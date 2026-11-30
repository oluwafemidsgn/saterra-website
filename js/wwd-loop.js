/* Saterra — Option A "What We Do" endless service row.
   The cards are cloned so the row never ends. It drifts on its own, pauses on hover,
   keyboard focus or the pause button, can be dragged (mouse or touch) with momentum,
   and the arrows step one card. Without JS it stays a normal sideways-scrolling row. */
(() => {
  const loopEl = document.querySelector('[data-loop]');
  if (!loopEl) return;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = loopEl.querySelector('.wwd__track');
  const cards = $$('.wwd-card', track);
  const N = cards.length;
  const bar = document.querySelector('[data-loop-bar]');
  const counter = document.querySelector('[data-loop-count]');
  const pauseBtn = document.querySelector('[data-loop-pause]');
  const align = document.querySelector('.wwd__head');
  loopEl.classList.add('is-loop');

  let step = 0, setW = 0, pad = 0;
  const build = () => {
    $$('.is-clone', track).forEach(c => c.remove());
    const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
    step = cards[0].offsetWidth + gap;
    setW = step * N;
    pad = align.getBoundingClientRect().left;
    // one set before the visible area + enough to fill the screen + one spare
    const copies = Math.ceil((loopEl.clientWidth + setW * 2) / setW) + 1;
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

  const AUTO = reduce ? 0 : 40;               // px per second
  let x = 0, speed = AUTO, vel = 0, hovering = false, focused = false, paused = reduce, resumeAt = 0, anim = null;
  const mod = v => ((v % setW) + setW) % setW;
  const render = () => {
    const p = mod(x);
    track.style.transform = `translate3d(${(pad - setW - p).toFixed(2)}px,0,0)`;
    if (bar) bar.style.transform = `translateX(${(p / setW * N * 100).toFixed(2)}%)`;
    const i = Math.floor(p / step + .5) % N + 1;
    if (counter) counter.textContent = `${String(i).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
  };

  // drag with momentum
  let down = false, moved = false, startX = 0, startPos = 0, lastX = 0, lastT = 0;
  loopEl.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    down = true; moved = false; anim = null; vel = 0;
    startX = lastX = e.clientX; startPos = x; lastT = performance.now();
  });
  loopEl.addEventListener('dragstart', e => e.preventDefault());
  window.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) { moved = true; loopEl.classList.add('is-dragging'); }
    if (!moved) return;
    const now = performance.now(), dt = Math.max(1, now - lastT);
    vel = -(e.clientX - lastX) / dt * 1000;
    lastX = e.clientX; lastT = now;
    x = startPos - dx;
  }, { passive: true });
  const endDrag = () => {
    if (!down) return; down = false;
    if (moved) { loopEl.classList.remove('is-dragging'); resumeAt = performance.now() + 1500; }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  loopEl.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

  // arrows / keyboard: ease to the next card edge
  const go = dir => {
    vel = 0;
    anim = { from: x, to: (Math.round(x / step) + dir) * step, t0: performance.now(), dur: reduce ? 1 : 650 };
    resumeAt = performance.now() + 3000;
  };
  document.querySelector('[data-loop-prev]')?.addEventListener('click', () => go(-1));
  document.querySelector('[data-loop-next]')?.addEventListener('click', () => go(1));
  loopEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });

  // pause conditions
  loopEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
  loopEl.addEventListener('pointerleave', () => { hovering = false; });
  loopEl.addEventListener('focusin', () => { focused = true; });
  loopEl.addEventListener('focusout', e => { if (!loopEl.contains(e.relatedTarget)) focused = false; });
  const setPaused = v => {
    paused = v;
    if (!pauseBtn) return;
    pauseBtn.setAttribute('aria-pressed', String(v));
    pauseBtn.setAttribute('aria-label', v ? 'Play services' : 'Pause services');
    pauseBtn.classList.toggle('is-paused', v);
  };
  setPaused(paused);
  pauseBtn?.addEventListener('click', () => setPaused(!paused));

  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(loopEl);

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
        speed += (target - speed) * Math.min(1, dt * 3);   // ease in and out of pauses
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
})();
