/* AIIP homepage — interactions for every section below the hero */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Content ---------- */
  const Z = {
    A: { name: 'Large-Scale Industrial', short: 'Heavy industry', group: 'industry', img: 'assets/zone-a.jpg',
      line: 'Petrochemicals, fertiliser, EV, steel and breweries. Large plots with direct gas, power and a seaport link.',
      focus: 'Heavy and power-dependent industry', feats: ['Large plots', 'Direct gas + power', 'Premium access', 'Seaport link'],
      ideal: 'Oil & gas, steel, EV assembly, large manufacturers', utils: ['gas', 'power', 'port'] },
    B: { name: 'Medium-Scale Industrial', short: 'Renewables', group: 'industry', img: 'assets/zone-b.jpg',
      line: 'Renewables, biotech, textiles, solar and recycling, clustered so neighbours become suppliers.',
      focus: 'Technology, renewables and textiles', feats: ['Medium plots', 'Cluster synergy', 'Flexible lease'],
      ideal: 'Biotech, solar, textile and recycling firms', utils: ['power', 'road'] },
    C: { name: 'Small-Scale & SME', short: 'SME & logistics', group: 'industry', img: 'assets/zone-c.jpg',
      line: 'Affordable plots, shared warehousing and SME services: the easiest way into the park.',
      focus: 'SMEs and logistics', feats: ['Affordable plots', 'Shared warehousing', 'SME services'],
      ideal: 'Logistics, warehousing, small manufacturing', utils: ['road', 'power'] },
    D: { name: 'Agro-Processing', short: 'Agro-processing', group: 'industry', img: 'assets/zone-d.jpg',
      line: 'Food, beverage, agro-export and animal feed, right beside the farmland that supplies them.',
      focus: 'Agro, food and export', feats: ['Close to farmland', 'Custom infrastructure', 'Export-ready'],
      ideal: 'Food & beverage, agro-processors, exporters', utils: ['road', 'port'] },
    E: { name: 'Residential', short: 'Residential', group: 'living', img: 'assets/zone-e.jpg',
      line: 'High, medium and low-density homes with green space, a golf course, schools and EV charging.',
      focus: 'Living spaces for the people who run the park', feats: ['Green spaces', 'Golf course', 'Schools', 'EV charging'],
      ideal: 'JV housing developers, staff quarters, homes', utils: ['power', 'road'] },
    F: { name: 'Innovation', short: 'Innovation hub', group: 'work', img: 'assets/zone-f.jpg',
      line: 'R&D labs, a conference and events district and the AIIP innovation hub, beside the plants they serve.',
      focus: 'Research, events and incubation', feats: ['Labs & R&D space', 'Conference centre', 'Innovation hub'],
      ideal: 'Tech firms, universities, start-ups', utils: ['power', 'road'] },
    G: { name: 'Commercial', short: 'Commercial', group: 'work', img: 'assets/zone-g.jpg',
      line: 'Banks, offices, shops and services: the everyday heart of the park.',
      focus: 'Retail, banking and offices', feats: ['Retail units', 'Commercial offices', 'Connectivity'],
      ideal: 'Banks, markets, shops and service firms', utils: ['road'] },
  };
  const IDS = Object.keys(Z);
  const VALUES = [
    'Eco-friendly solutions for industry and community, guided by a live Environmental & Social Impact Assessment.',
    'Green technologies that redefine industrial practice, with a dedicated innovation hub at the centre of the park.',
    'Communities, partners and local businesses help shape every initiative.',
    'Robust governance frameworks guide our decisions, and progress is reported in the open.',
    'Infrastructure planned for the long term: power, gas, water and roads built to last.',
  ];
  const MILESTONES = [
    ['2021', 'Park unveiled', 'Abia State Government unveils AIIP after acquiring 1,936 hectares in Owaza, Ukwa.'],
    ['2023', 'Feasibility by KPMG & ARUP', 'Commercial and technical feasibility studies completed.'],
    ['Sep 2023', 'Groundbreaking', 'Official ceremony on 30 September 2023.'],
    ['Dec 2023', 'HSI signs as first anchor', 'A private modular refinery is confirmed inside the park.'],
    ['2023–24', 'Major players register interest', 'NCDMB, TotalEnergies, Afrique Mundus and others.'],
    ['Nov 2024', 'ESIA begins', 'Environmental & Social Impact Assessment kicks off.'],
    ['2024', 'Land selection', 'NCDMB, TotalEnergies and Lijie Gas assess and select sites.'],
    ['Mar 2025', 'Pre-construction', 'Land clearing and access-road set-out under way.'],
  ];
  const INFRA = [
    ['gas', 'Direct gas supply', 'Gas on plot for power-hungry and process industries.', 'Zone A · process & heavy industry'],
    ['power', 'Power on plot', 'Dedicated supply for heavy and medium industry.', 'Zones A, B, C · industrial supply'],
    ['port', 'Seaport access', 'Raw materials in, finished goods out, fast.', 'Export-ready logistics corridor'],
    ['road', 'Premium road access', 'Tree-lined boulevards connecting every zone.', 'Central spine · all seven zones'],
  ];
  const JOURNEY = [
    ['gas', 'Inquiry', 'Register your interest. Our Investor Relations team will set up a call within days.'],
    ['A', 'Zone & plot', 'We match your operation to the right zone and plot size, with utilities mapped to your needs.'],
    ['road', 'Licensing', 'Obtain your Free Trade Zone operating licence through a streamlined, guided process.'],
    ['build', 'Build', 'Break ground with gas, power and road access already in place.'],
  ];

  /* ---------- Helpers ---------- */
  function iconHTML(id) { return ISO.icon(id); }
  function hydrateIcons(root = document) {
    $$('[data-icon]', root).forEach((el) => { if (!el.firstElementChild) el.innerHTML = iconHTML(el.dataset.icon); stagger(el); });
  }
  function stagger(root) { $$('.ico .b, .ico .tree', root).forEach((b, i) => b.style.setProperty('--i', i)); }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

  /* ---------- Nav anchors ---------- */
  const anchors = { About: '#vision', Masterplan: '#walk', Zones: '#zones', Invest: '#invest', Milestones: '#milestones', Contact: '.footer' };
  $$('.nav-links a').forEach((a) => { const t = anchors[a.textContent.trim()]; if (t) a.href = t.startsWith('#') ? t : '#'; a.addEventListener('click', (e) => { const el = $(t); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } }); });
  $$('.intro .btn-green, .final .btn-cream').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); $('#walk').scrollIntoView({ behavior: 'smooth' }); }));
  $$('.nav-cta, .intro .btn-line, .final .btn-glass').forEach((b) => b.setAttribute('data-open', 'register'));

  /* ============ VISION: word-by-word fill + value tabs ============ */
  const statement = $('#statement');
  (function split(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
          else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = t; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else split(n);
    });
  })(statement);
  const words = $$('.wd', statement);
  let litWords = -1;
  function visionFrame() {
    const r = statement.getBoundingClientRect();
    const t = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35));
    const n = reduced ? words.length : Math.round(t * words.length);
    if (n !== litWords) { litWords = n; words.forEach((w, i) => w.classList.toggle('on', i < n)); }
  }
  const valueCopy = $('#valueCopy');
  function setValue(i) {
    $$('#values button').forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    valueCopy.textContent = VALUES[i];
    valueCopy.classList.remove('swap'); void valueCopy.offsetWidth; valueCopy.classList.add('swap');
  }
  $('#values').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setValue(+b.dataset.v); });
  setValue(0);

  /* ============ ZONE WALK: pinned, scroll steps through 7 zones ============ */
  const walk = $('#walk'), imgs = $('#walkImgs'), tabs = $('#walkTabs'), card = $('#walkCard');
  IDS.forEach((id, i) => {
    imgs.insertAdjacentHTML('beforeend', `<img src="${Z[id].img}" alt="Concept render of Zone ${id}, ${Z[id].name}" ${i ? 'loading="lazy"' : ''}/>`);
    tabs.insertAdjacentHTML('beforeend', `<button role="tab" aria-selected="false" data-i="${i}" aria-label="Zone ${id}: ${Z[id].name}"><span class="ico-tile" data-icon="${id}"></span>${id}</button>`);
  });
  const mini = ISO.park();
  $('#minimap').insertAdjacentHTML('beforeend', mini.markup);
  const miniSvg = $('#minimap svg');
  let walkIdx = -1;
  function setWalk(i) {
    if (i === walkIdx) return;
    walkIdx = i; const id = IDS[i], z = Z[id];
    $$('img', imgs).forEach((im, k) => im.classList.toggle('on', k === i));
    $$('button', tabs).forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    IDS.forEach((k) => miniSvg.classList.toggle('lit-' + k, k === id));
    $('#walkNum').textContent = String(i + 1).padStart(2, '0');
    card.innerHTML = `<small>ZONE ${id}</small><h3>${z.name}</h3><p>${z.line}</p>
      <div class="feats">${z.feats.map((f) => `<span>${f}</span>`).join('')}</div>
      <div class="card-foot"><button class="btn btn-mint" data-zone="${id}">Explore Zone ${id} ↗</button><span class="ideal">Ideal for<br>${z.ideal}</span></div>`;
    const tab = tabs.children[i];
    if (innerWidth <= 900) tabs.scrollTo({ left: tab.offsetLeft - 8, behavior: 'smooth' });
  }
  const walkPinned = () => innerWidth > 900 && !reduced;
  function walkFrame() {
    if (!walkPinned()) return;
    const r = walk.getBoundingClientRect();
    const t = clamp(-r.top / (walk.offsetHeight - innerHeight));
    $('#walkBar').style.width = t * 100 + '%';
    setWalk(Math.min(6, Math.floor(t * 7)));
  }
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i;
    if (walkPinned()) {
      const top = walk.offsetTop + ((i + 0.5) / 7) * (walk.offsetHeight - innerHeight);
      scrollTo({ top, behavior: 'smooth' });
    } else setWalk(i);
  });
  card.addEventListener('click', (e) => { const b = e.target.closest('[data-zone]'); if (b) openZone(b.dataset.zone); });
  // swipe the render on touch
  let sx = null;
  $('#walkMedia').addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  $('#walkMedia').addEventListener('touchend', (e) => {
    if (sx === null || walkPinned()) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) setWalk((walkIdx + (dx < 0 ? 1 : 6)) % 7);
  });
  setWalk(0);

  /* ============ ZONES GRID: filter, tilt, drawer ============ */
  const grid = $('#zoneGrid');
  IDS.forEach((id) => {
    const z = Z[id];
    grid.insertAdjacentHTML('beforeend', `<button class="zcard reveal" data-zone="${id}" data-group="${z.group}" aria-label="Open Zone ${id}: ${z.name}">
      <span class="zimg"><img src="${z.img}" alt="" loading="lazy"/></span><span class="ico-tile" data-icon="${id}"></span>
      <span class="zbody"><small>ZONE ${id}</small><h3>${z.name}</h3><p>${z.line.split('.')[0]}.</p><span class="more">Explore zone <i>↗</i></span></span></button>`);
  });
  grid.insertAdjacentHTML('beforeend', `<div class="zcard cta reveal" data-group="all"><h3>Not sure which zone fits?</h3><p>Tell our Investor Relations team what you make. We will match you to a zone and a plot.</p><div class="row"><span class="ico-tile" data-icon="build"></span><button class="btn btn-mint" data-open="register">Talk to IR ↗</button></div></div>`);
  $$('.zcard', grid).forEach((c, i) => { c.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(c); });
  setTimeout(() => $$('.zcard', grid).forEach((c) => (c.style.transitionDelay = '')), 2500);
  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.f;
    $$('.zcard', grid).forEach((c) => c.classList.toggle('out', f !== 'all' && c.dataset.group !== f && c.dataset.group !== 'all'));
  });
  grid.addEventListener('click', (e) => { const c = e.target.closest('.zcard[data-zone]'); if (c) openZone(c.dataset.zone); });
  if (matchMedia('(pointer: fine)').matches && !reduced) {
    grid.addEventListener('pointermove', (e) => {
      const c = e.target.closest('.zcard'); if (!c || c.classList.contains('out')) return;
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 8}deg) translateY(-6px)`;
    });
    grid.addEventListener('pointerout', (e) => { const c = e.target.closest('.zcard'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; });
  }

  /* ============ INFRA: icons assemble, hover replays ============ */
  const infraGrid = $('#infraGrid');
  INFRA.forEach(([k, t, d, s], i) => {
    infraGrid.insertAdjacentHTML('beforeend', `<article class="icard assemble reveal" tabindex="0"><span class="num">0${i + 1}</span><div class="art" data-icon="${k}"></div><h3>${t}</h3><p>${d}</p><div class="stat-line">${s}</div></article>`);
  });
  $$('.icard', infraGrid).forEach((c, i) => {
    c.style.transitionDelay = i * 90 + 'ms'; io.observe(c);
    c.addEventListener('pointerenter', () => { if (!c.classList.contains('in')) return; c.classList.remove('in'); void c.offsetWidth; requestAnimationFrame(() => c.classList.add('in')); });
  });
  io.observe($('.infra-copy'));

  /* ============ MILESTONES: line draws, items light, parallax ============ */
  const msList = $('#msList');
  MILESTONES.forEach(([d, t, p], i) => {
    const now = i === MILESTONES.length - 1;
    msList.insertAdjacentHTML('beforeend', `<li class="ms-item${now ? ' now' : ''}"><time>${d}</time><div><h3>${t}</h3><p>${p}</p>${now ? '<span class="here">● We are here</span>' : ''}</div></li>`);
  });
  const msItems = $$('.ms-item', msList), siteImg = $('.site-card img');
  function msFrame() {
    const r = msList.getBoundingClientRect(), mid = innerHeight * 0.6;
    const t = clamp((mid - r.top) / r.height);
    $('#msFill').style.height = t * 100 + '%';
    msItems.forEach((li) => li.classList.toggle('in', li.getBoundingClientRect().top < mid));
    const sr = siteImg.parentElement.getBoundingClientRect();
    if (!reduced) siteImg.style.transform = `translateY(${clamp((sr.top + sr.height / 2 - innerHeight / 2) / innerHeight, -1, 1) * -40 - 20}px)`;
  }

  /* ============ INVEST: auto-cycling journey ============ */
  const journey = $('#journey'), jCopy = $('#journeyCopy');
  JOURNEY.forEach(([k, t], i) => journey.insertAdjacentHTML('beforeend', `<button role="tab" aria-selected="false" data-j="${i}"><span class="ico-tile" data-icon="${k}"></span><small>STEP ${i + 1}</small><strong>${t}</strong><i class="bar"></i></button>`));
  let jIdx = 0, jTimer = null;
  const J_DUR = 4000;
  function setJourney(i) {
    jIdx = i;
    $$('button', journey).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); const bar = $('.bar', b); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; });
    jCopy.textContent = JOURNEY[i][2];
    jCopy.classList.remove('swap'); void jCopy.offsetWidth; jCopy.classList.add('swap');
  }
  function startJourney() { if (reduced) return; clearInterval(jTimer); jTimer = setInterval(() => setJourney((jIdx + 1) % 4), J_DUR); }
  journey.style.setProperty('--dur', J_DUR + 'ms');
  journey.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { setJourney(+b.dataset.j); startJourney(); } });
  journey.addEventListener('pointerenter', () => { clearInterval(jTimer); journey.classList.add('paused'); });
  journey.addEventListener('pointerleave', () => { journey.classList.remove('paused'); startJourney(); });
  setJourney(0);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) startJourney(); else clearInterval(jTimer); }).observe(journey);
  jCopy.classList.add('value-copy');

  /* ============ OVERLAYS: zone drawer + register modal ============ */
  const overlay = $('#overlay'), drawer = $('#drawer'), modal = $('#modal');
  let lastFocus = null;
  function openOverlay(mode) {
    lastFocus = document.activeElement;
    overlay.hidden = false; overlay.className = 'overlay open mode-' + mode;
    document.body.classList.add('locked');
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('show')));
    setTimeout(() => $(mode === 'drawer' ? '.x' : 'input, select', mode === 'drawer' ? drawer : modal)?.focus(), 350);
  }
  function closeOverlay() {
    overlay.classList.remove('show');
    setTimeout(() => { overlay.hidden = true; overlay.className = 'overlay'; document.body.classList.remove('locked'); lastFocus?.focus?.(); }, 450);
  }
  function openZone(id) {
    const z = Z[id], i = IDS.indexOf(id);
    drawer.innerHTML = `<div class="dimg"><img src="${z.img}" alt="Concept render of Zone ${id}"/><button class="x" data-close aria-label="Close">×</button><span class="ico-tile assemble" data-icon="${id}"></span></div>
      <div class="dbody"><small>ZONE ${id}</small><h3 id="drawerTitle">${z.name}</h3><p class="lead">${z.line}</p>
      <dl><div><dt>Focus</dt><dd>${z.focus}</dd></div><div><dt>Features</dt><dd>${z.feats.join(' · ')}</dd></div><div><dt>Ideal for</dt><dd>${z.ideal}</dd></div>
      <div><dt>Utilities</dt><dd style="display:flex;gap:8px">${z.utils.map((u) => `<span class="ico-tile" data-icon="${u}" style="width:52px;height:52px;background:#fff" title="${u}"></span>`).join('')}</dd></div></dl>
      <div class="dnav"><button class="btn btn-green" data-open="register" data-zone-pre="${id}">Register interest in Zone ${id} ↗</button></div>
      <div class="dpager"><button data-go="${IDS[i - 1] || ''}" ${i ? '' : 'disabled'}>← Zone ${IDS[i - 1] || ''}</button><button data-go="${IDS[i + 1] || ''}" ${i < 6 ? '' : 'disabled'}>Zone ${IDS[i + 1] || ''} →</button></div></div>`;
    hydrateIcons(drawer);
    if (overlay.hidden || !overlay.classList.contains('mode-drawer')) openOverlay('drawer');
    drawer.scrollTop = 0;
    setTimeout(() => $('.dimg .assemble', drawer)?.classList.add('in'), 300);
  }
  const zoneSelect = $('#zoneSelect');
  zoneSelect.innerHTML = `<option value="">Not sure yet. Help me choose</option>` + IDS.map((id) => `<option value="${id}">Zone ${id} · ${Z[id].name}</option>`).join('');
  function openRegister(pre) {
    $('#regForm').hidden = false; $('#regDone').hidden = true;
    if (pre) zoneSelect.value = pre;
    if (!overlay.hidden && overlay.classList.contains('mode-drawer')) { overlay.className = 'overlay open mode-modal'; requestAnimationFrame(() => overlay.classList.add('show')); }
    else openOverlay('modal');
  }
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open="register"]');
    if (o) { e.preventDefault(); openRegister(o.dataset.zonePre); return; }
    if (e.target.closest('[data-close]')) { closeOverlay(); return; }
    const g = e.target.closest('[data-go]'); if (g && g.dataset.go) openZone(g.dataset.go);
  });
  addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') closeOverlay();
    if (overlay.classList.contains('mode-drawer') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const cur = $('#drawerTitle', drawer) && IDS.find((id) => Z[id].name === $('#drawerTitle').textContent);
      const n = IDS[IDS.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : -1)]; if (n) openZone(n);
    }
    if (e.key === 'Tab') { // keep focus inside the dialog
      const box = overlay.classList.contains('mode-drawer') ? drawer : modal;
      const f = $$('button, input, select, textarea, a[href]', box).filter((x) => !x.disabled && x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#regForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target; let ok = true;
    $$('input[required]', f).forEach((i) => { const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); i.classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) { $('.bad', f).focus(); return; }
    // Front-end only for the presentation: wire to the IR inbox / Jotform later.
    $('#doneZone').textContent = zoneSelect.value ? `Zone ${zoneSelect.value} · ${Z[zoneSelect.value].name}` : 'the right zone for you';
    f.hidden = true; const d = $('#regDone'); d.hidden = false;
    const ic = $('.done-ico', d); ic.innerHTML = ''; ic.classList.add('assemble'); ic.classList.remove('in'); hydrateIcons(d);
    requestAnimationFrame(() => requestAnimationFrame(() => ic.classList.add('in')));
    f.reset();
  });
  $$('#regForm input').forEach((i) => i.addEventListener('input', () => i.classList.remove('bad')));

  /* ============ FOOTER ============ */
  $('#news').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target, v = f.email.value.trim(), msg = $('#newsMsg');
    f.classList.remove('err'); void f.offsetWidth;
    if (!/^\S+@\S+\.\S+$/.test(v)) { f.classList.add('err'); msg.textContent = 'Please enter a valid email address.'; return; }
    msg.textContent = `Thanks, we’ll send build updates to ${v}.`; f.reset();
  });
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Boot ---------- */
  hydrateIcons();
  $$('.walk-tabs [data-icon], .journey [data-icon]').forEach(stagger);
  (function loop() { visionFrame(); walkFrame(); msFrame(); requestAnimationFrame(loop); })();
})();
