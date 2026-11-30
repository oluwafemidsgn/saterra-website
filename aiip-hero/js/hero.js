/* AIIP hero — scroll choreography
   0.00–0.22  The model      card grows from inset to full-bleed, headline lifts away
   0.24–0.52  Seven zones    zones light up green one by one, chips + pins pop in
   0.56–0.80  The reveal     a light-edged wipe turns the maquette into the render
   0.84–0.96  The place      slow dolly, hotspots, closing line + CTAs            */

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  const hero = $('#hero'), pin = $('.pin', hero), intro = $('#intro'), stage = $('#stage');
  const modelBox = $('#modelBox'), modelTilt = $('#modelTilt'), pinsEl = $('#pins');
  const renderLayer = $('#renderLayer'), coverBox = $('#coverBox'), img = $('img', coverBox);
  const wipe = $('#wipeEdge'), toggle = $('#toggle'), thumb = $('.toggle-thumb', toggle);
  const chipsEl = $('#chips'), hsEl = $('#hotspots'), finalEl = $('#final'), caption = $('#caption');
  const rail = $('#rail'), railItems = $$('li', rail), cue = $('#cue'), nav = $('#nav');

  /* ---------- Content ---------- */
  const ZONES = {
    A: { name: 'Heavy industry', full: 'Large-Scale Industrial', line: 'Petrochemicals, steel, EV and breweries. Direct gas, power and a seaport link.', img: 'assets/zone-a.jpg' },
    B: { name: 'Renewables', full: 'Medium-Scale Industrial', line: 'Solar, biotech, textiles and recycling, clustered for synergy.', img: 'assets/zone-b.jpg' },
    C: { name: 'SME & logistics', full: 'Small-Scale & SME', line: 'Affordable plots, shared warehousing and SME services.', img: 'assets/zone-c.jpg' },
    D: { name: 'Agro-processing', full: 'Agro-Industrial Processing', line: 'Food, beverage and agro-export beside the farmland.', img: 'assets/zone-d.jpg' },
    E: { name: 'Residential', full: 'Residential', line: 'Homes, schools, green space, golf and EV charging.', img: 'assets/zone-e.jpg' },
    F: { name: 'Innovation hub', full: 'Innovation', line: 'R&D labs, conferences and the AIIP innovation hub.', img: 'assets/zone-f.jpg' },
    G: { name: 'Commercial', full: 'Commercial', line: 'Banks, offices, retail and services for the park.', img: 'assets/zone-g.jpg' },
  };
  const LIT_ORDER = ['A', 'B', 'F', 'D', 'C', 'G', 'E'];
  const CHIPS = ['A', 'B', 'F', 'D'];
  // Hotspot positions as % of the render image
  const HOTSPOTS = [
    { z: 'A', x: 42, y: 19 }, { z: 'B', x: 19, y: 31 }, { z: 'D', x: 28, y: 50 },
    { z: 'F', x: 52.5, y: 37 }, { z: 'C', x: 85, y: 37 }, { z: 'E', x: 77, y: 70 },
  ];

  /* ---------- Build DOM ---------- */
  const park = ISO.park();
  modelTilt.innerHTML = park.markup;
  const svg = $('svg', modelTilt);
  const [, , vbW, vbH] = svg.getAttribute('viewBox').split(' ').map(Number);
  const modelRatio = vbW / vbH;
  const imgRatio = 1536 / 864;

  const pinNodes = {};
  Object.entries(park.anchors).forEach(([z, [x, y]]) => {
    const el = document.createElement('span');
    el.className = 'pin-tag';
    el.style.left = x + '%'; el.style.top = y + '%';
    el.innerHTML = `<b>${z}</b>${ZONES[z].name}`;
    pinsEl.appendChild(el); pinNodes[z] = el;
  });

  const chipNodes = {};
  CHIPS.forEach((z) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'chip'; el.dataset.zone = z;
    el.innerHTML = `<span class="ico-wrap">${ISO.icon(z)}</span><span><small>ZONE ${z}</small><strong>${ZONES[z].name}</strong></span>`;
    chipsEl.appendChild(el); chipNodes[z] = el;
  });

  const hsNodes = {};
  HOTSPOTS.forEach((h, i) => {
    const z = ZONES[h.z];
    const el = document.createElement('div');
    el.className = 'hs'; el.style.left = h.x + '%'; el.style.top = h.y + '%'; el.style.transitionDelay = i * 90 + 'ms';
    el.innerHTML = `<button class="hs-dot" aria-label="Zone ${h.z}: ${z.full}"></button><span class="hs-label">${h.z} · ${z.name}</span>
      <div class="hs-card" role="tooltip"><img src="${z.img}" alt="" loading="lazy"/><div class="row"><span class="ico-wrap">${ISO.icon(h.z)}</span><span><small>ZONE ${h.z}</small><strong>${z.full}</strong></span></div><em>${z.line}</em></div>`;
    hsEl.appendChild(el); hsNodes[h.z] = el;
  });

  /* ---------- State ---------- */
  let vw = innerWidth, vh = innerHeight, mobile = vw < 641;
  let p = 0, sp = 0;               // raw + smoothed scroll progress
  let rDisp = 0;                   // displayed reveal (0 model … 1 render)
  let manual = null, manualAt = 0; // toggle override
  let mx = 0, my = 0, smx = 0, smy = 0; // pointer parallax
  let litCount = -1, activeZone = null, hoverZone = null, lastStep = -1;
  let panX = 0, panY = 0;

  function measure() {
    vw = innerWidth; vh = innerHeight; mobile = vw < 641;
  }

  function progress() {
    const r = hero.getBoundingClientRect();
    const range = hero.offsetHeight - vh;
    return clamp(-r.top / range);
  }

  function fitBox(el, W, H, ratio, mode, scale = 1) {
    let w, h;
    if (mode === 'cover') { w = Math.max(W, H * ratio); h = w / ratio; }
    else { w = Math.min(W, H * ratio); h = w / ratio; }
    el.style.width = w * scale + 'px'; el.style.height = h * scale + 'px';
    return [w * scale, h * scale];
  }

  /* ---------- Frame ---------- */
  function frame() {
    p = progress();
    sp = lerp(sp, p, 0.12);
    if (Math.abs(sp - p) < 0.0004) sp = p;

    // 1 — card expansion
    const e = easeIO(seg(sp, 0, 0.22));
    const introH = intro.offsetHeight;
    const w0 = mobile ? vw - 24 : Math.min(1360, vw - 80);
    const h0 = mobile ? vh * 0.62 : Math.min(780, w0 * 0.58);
    const t0 = Math.min(introH + (mobile ? 28 : 36), vh * (mobile ? 0.74 : 0.68));
    const w = lerp(w0, vw, e), h = lerp(h0, vh, e), top = lerp(t0, 0, e);
    stage.style.width = w + 'px'; stage.style.height = h + 'px';
    stage.style.transform = `translate3d(${(vw - w) / 2}px, ${top}px, 0)`;
    stage.style.borderRadius = lerp(mobile ? 24 : 32, 0, e) + 'px';

    intro.style.opacity = 1 - seg(sp, 0.02, 0.14);
    intro.style.transform = `translate3d(0, ${-e * 140}px, 0) scale(${1 - e * 0.04})`;

    // 2 — zones light up
    const zp = seg(sp, 0.24, 0.52);
    const n = sp < 0.24 ? 0 : Math.min(7, Math.floor(zp * 7) + 1);
    if (n !== litCount) {
      litCount = n;
      LIT_ORDER.forEach((z, i) => svg.classList.toggle('lit-' + z, i < n));
      activeZone = n > 0 && sp < 0.56 ? LIT_ORDER[n - 1] : null;
      Object.entries(pinNodes).forEach(([z, el]) => el.classList.toggle('on', z === activeZone));
      CHIPS.forEach((z) => chipNodes[z].classList.toggle('on', LIT_ORDER.indexOf(z) < n));
    }

    // model fit + camera drift toward the active zone
    const pad = mobile ? 0.94 : 0.84;
    const [bw, bh] = fitBox(modelBox, w * pad, h * (mobile ? 0.7 : 0.78), modelRatio, 'contain');
    const zoom = 1 + 0.1 * seg(sp, 0.18, 0.56) + (mobile ? 0.35 * e : 0);
    let tx = 0, ty = 0;
    if (activeZone) {
      const [ax, ay] = park.anchors[activeZone];
      tx = (50 - ax) / 100 * bw * 0.22; ty = (50 - ay) / 100 * bh * 0.18;
    }
    panX = lerp(panX, tx, 0.05); panY = lerp(panY, ty, 0.05);
    smx = lerp(smx, mx, 0.06); smy = lerp(smy, my, 0.06);
    const rx = lerp(16, 0, e) + smy * -4, ry = smx * 5;
    modelBox.style.transform = `translate(calc(-50% + ${panX}px), calc(-50% + ${panY + (mobile ? 0 : h * 0.03)}px)) perspective(1600px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${zoom})`;

    // 3 — reveal
    let target = ease(seg(sp, 0.56, 0.8));
    if (manual !== null) {
      if (Math.abs(sp - manualAt) > 0.04) manual = null; else target = manual;
    }
    rDisp = lerp(rDisp, target, manual !== null ? 0.075 : 0.2);
    if (Math.abs(rDisp - target) < 0.001) rDisp = target;
    const pct = rDisp * 100;
    renderLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    wipe.style.left = pct + '%';
    wipe.style.opacity = rDisp > 0.005 && rDisp < 0.995 ? 1 : 0;
    // the model blurs slightly as the real place takes over
    $('#modelLayer').style.filter = rDisp > 0.01 && rDisp < 0.99 ? `blur(${rDisp * 2}px)` : '';

    // 4 — the place
    const f = seg(sp, 0.84, 0.96);
    fitBox(coverBox, w, h, imgRatio, 'cover');
    const s = 1.12 - 0.08 * rDisp + 0.09 * ease(f);
    img.style.transform = `translate3d(${smx * -14}px, ${smy * -10}px, 0) scale(${s})`;
    hsEl.style.transform = img.style.transform; hsEl.style.transformOrigin = '55% 45%';
    renderLayer.style.setProperty('--shade', (0.35 * rDisp + 0.65 * f).toFixed(3));
    const showHs = rDisp > 0.97 && (f > 0.05 || manual === 1) && !(mobile && f > 0.4);
    HOTSPOTS.forEach((hs) => hsNodes[hs.z].classList.toggle('on', showHs));
    finalEl.classList.toggle('on', f > 0.35 && rDisp > 0.9);
    hsEl.classList.toggle('quiet', f > 0.35);
    rail.classList.toggle('done', f > 0.3);
    chipsEl.style.opacity = f > 0.2 ? 0 : 1;
    chipsEl.style.pointerEvents = f > 0.2 ? 'none' : '';
    caption.classList.toggle('on', rDisp > 0.9 && f < 0.3);

    // toggle reflects what's on screen
    setToggle(rDisp > 0.5 ? 'render' : 'model');

    // rail + cue
    const step = sp < 0.24 ? 0 : sp < 0.56 ? 1 : sp < 0.84 ? 2 : 3;
    if (step !== lastStep) { lastStep = step; railItems.forEach((li, i) => li.classList.toggle('active', i === step)); }
    rail.classList.toggle('on', e > 0.92);
    rail.classList.toggle('dark', rDisp < 0.5);
    cue.classList.toggle('gone', p > 0.015);

    requestAnimationFrame(frame);
  }

  /* ---------- Toggle ---------- */
  let shownView = null;
  function setToggle(view) {
    if (view === shownView) return;
    shownView = view;
    $$('button', toggle).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    const btn = $(`button[data-view="${view}"]`, toggle);
    thumb.style.width = btn.offsetWidth + 'px';
    thumb.style.transform = `translateX(${btn.offsetLeft - 5}px)`;
  }
  toggle.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    manual = b.dataset.view === 'render' ? 1 : 0; manualAt = sp;
    if (reduced) applyReduced(manual);
  });

  /* ---------- Chips: hover links to the model / the render ---------- */
  chipsEl.addEventListener('pointerover', (ev) => {
    const c = ev.target.closest('.chip'); if (!c) return;
    setHover(c.dataset.zone);
  });
  chipsEl.addEventListener('pointerout', (ev) => {
    const c = ev.target.closest('.chip'); if (!c || c.contains(ev.relatedTarget)) return;
    setHover(null);
  });
  chipsEl.addEventListener('click', (ev) => {
    const c = ev.target.closest('.chip'); if (!c) return;
    // jump the story to the moment this zone lights up
    const i = LIT_ORDER.indexOf(c.dataset.zone);
    scrollToP(0.24 + (i + 0.5) / 7 * 0.28);
  });
  function setHover(z) {
    if (hoverZone) { svg.classList.remove('hl-' + hoverZone); hsNodes[hoverZone]?.classList.remove('force'); pinNodes[hoverZone].classList.remove('on'); }
    hoverZone = z;
    if (z) {
      svg.classList.add('hl-' + z);
      if (rDisp < 0.5) pinNodes[z].classList.add('on');
      else hsNodes[z]?.classList.add('force');
    }
    if (!z && activeZone) pinNodes[activeZone].classList.add('on');
  }

  /* ---------- Rail ---------- */
  railItems.forEach((li) => li.addEventListener('click', () => scrollToP(parseFloat(li.dataset.at))));
  function scrollToP(t) {
    const top = hero.offsetTop + t * (hero.offsetHeight - vh);
    scrollTo({ top, behavior: 'smooth' });
  }

  /* ---------- Nav hide/show ---------- */
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y > 140 && y > lastY + 4) nav.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 140) nav.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });

  /* ---------- Pointer: parallax, magnetic buttons, cursor ---------- */
  const cursor = $('.cursor'), cursorLabel = $('.cursor-label', cursor);
  let cx = -100, cy = -100, ccx = -100, ccy = -100;
  addEventListener('pointermove', (ev) => {
    mx = ev.clientX / vw - 0.5; my = ev.clientY / vh - 0.5;
    cx = ev.clientX; cy = ev.clientY;
    cursor.classList.add('on');
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.remove('on'));

  if (finePointer && !reduced) {
    (function loop() {
      ccx = lerp(ccx, cx, 0.22); ccy = lerp(ccy, cy, 0.22);
      cursor.style.transform = `translate3d(${ccx}px, ${ccy}px, 0)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', (ev) => {
      const t = ev.target;
      const interactive = t.closest('a, button, .chip, .hs-dot');
      const onStage = t.closest('#stage') && !interactive;
      cursor.classList.toggle('big', !!interactive);
      const label = onStage && sp < 0.8 && rDisp < 0.5;
      cursor.classList.toggle('label', label);
      cursorLabel.textContent = label ? 'Scroll\nto build' : '';
    });

    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (ev) => {
        const r = el.getBoundingClientRect();
        const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
        el.style.transition = 'transform .15s ease-out';
        el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = 'transform .6s cubic-bezier(.34,1.56,.64,1)';
        el.style.transform = '';
      });
    });
  }

  /* ---------- Stat count-up ---------- */
  function countUp() {
    const el = $('#statNum'), to = 1936, dur = 1800, t0 = performance.now();
    (function tick(t) {
      const k = ease(clamp((t - t0) / dur));
      el.textContent = Math.round(to * k).toLocaleString('en-US');
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* ---------- Reduced motion ---------- */
  function applyReduced(r) {
    renderLayer.style.clipPath = r ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)';
    setToggle(r ? 'render' : 'model');
    HOTSPOTS.forEach((hs) => hsNodes[hs.z].classList.toggle('on', !!r));
  }

  /* ---------- Boot ---------- */
  addEventListener('resize', measure);
  measure();
  // Lay out immediately; play the intro once the render + fonts are ready (max 1.2s wait).
  if (reduced) {
    LIT_ORDER.forEach((z) => svg.classList.add('lit-' + z));
    CHIPS.forEach((z) => chipNodes[z].classList.add('on'));
    const ro = () => { fitBox(modelBox, stage.clientWidth * 0.9, stage.clientHeight * 0.8, modelRatio, 'contain'); fitBox(coverBox, stage.clientWidth, stage.clientHeight, imgRatio, 'cover'); };
    ro(); addEventListener('resize', ro);
    applyReduced(1);
  } else {
    frame();
  }
  let booted = false;
  const boot = () => {
    if (booted) return; booted = true;
    requestAnimationFrame(() => document.body.classList.add('is-loaded'));
    setTimeout(countUp, 900);
  };
  const imgReady = img.complete ? Promise.resolve() : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
  Promise.all([imgReady, document.fonts ? document.fonts.ready : null]).then(boot);
  setTimeout(boot, 1200);
})();
