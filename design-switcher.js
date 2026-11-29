/* Saterra — design switcher
   Lets the client flip between homepage design options while they decide.

   To add a new design: add one entry to DESIGNS below and include this script
   on the new page:  <script src="/design-switcher.js" defer></script>
   (Optional: data-bottom-mobile="96" on the script tag lifts the button above
   a sticky mobile bar.)

   Renders:
   - a floating "Design" button (bottom-right) with a menu of all options
   - a plain list of links inside any element with [data-design-links] (e.g. the footer)
*/
(() => {
  const DESIGNS = [
    { id: 'a', name: 'Option A', label: 'Classic', note: 'Refined first design', href: '/' },
    { id: 'b', name: 'Option B', label: 'Interactive', note: 'Parallax collage', href: '/c2/' },
    // { id: 'c', name: 'Option C', label: '…', note: '…', href: '/c3/' },
  ];

  const norm = p => (p.replace(/index\.html$/, '').replace(/\/+$/, '') || '/');
  const here = norm(location.pathname);
  const current = DESIGNS.find(d => norm(d.href) === here) || DESIGNS[0];
  const script = document.currentScript;
  const bottomMobile = Number(script?.dataset.bottomMobile || 20);

  const css = `
  body::after{content:"";display:block;height:76px}
  .dsw{position:fixed;right:20px;bottom:20px;z-index:9999;font:500 14px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff}
  .dsw__btn{display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(3,26,36,.88);color:inherit;font:inherit;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);transition:border-color .2s}
  .dsw__btn:hover,.dsw.is-open .dsw__btn{border-color:#EB6123}
  .dsw__badge{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#EB6123;font-weight:600;font-size:13px}
  .dsw__lbl small{display:block;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#A9C4CF;margin-bottom:2px}
  .dsw__chev{width:10px;height:10px;border-right:1.5px solid #A9C4CF;border-bottom:1.5px solid #A9C4CF;transform:translateY(2px) rotate(-135deg);margin-left:2px;transition:transform .25s}
  .dsw.is-open .dsw__chev{transform:translateY(-2px) rotate(45deg)}
  .dsw__menu{position:absolute;right:0;bottom:calc(100% + 10px);min-width:260px;padding:8px;border-radius:16px;background:rgba(3,26,36,.96);border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 50px rgba(0,0,0,.45);opacity:0;visibility:hidden;transform:translateY(6px);transition:opacity .2s,transform .2s,visibility .2s}
  .dsw.is-open .dsw__menu{opacity:1;visibility:visible;transform:none}
  .dsw__title{padding:8px 10px 10px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#A9C4CF}
  .dsw__opt{display:flex;align-items:center;gap:12px;padding:10px;border-radius:10px;color:#fff;text-decoration:none}
  .dsw__opt:hover,.dsw__opt:focus-visible{background:rgba(255,255,255,.08);outline:none}
  .dsw__opt .dsw__badge{background:#165068}
  .dsw__opt[aria-current="page"] .dsw__badge{background:#EB6123}
  .dsw__opt span:last-child small{display:block;color:#A9C4CF;font-weight:400;font-size:12px;margin-top:2px}
  .dsw__opt[aria-current="page"]::after{content:"Viewing";margin-left:auto;font-size:11px;color:#EB6123}
  .dsw-links{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:13px;color:#A9C4CF}
  .dsw-links a{color:inherit;text-decoration:none;border-bottom:1px solid transparent}
  .dsw-links a:hover{color:#fff;border-color:#EB6123}
  .dsw-links a[aria-current="page"]{color:#EB6123}
  @media (max-width:960px){.dsw{right:16px;bottom:${bottomMobile}px}.dsw__lbl{display:none}.dsw__btn{padding:6px}.dsw__chev{display:none}}
  @media print{.dsw{display:none}}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const opt = d => `<a class="dsw__opt" href="${d.href}" ${d === current ? 'aria-current="page"' : ''}>
      <span class="dsw__badge">${d.id.toUpperCase()}</span>
      <span>${d.name} · ${d.label}<small>${d.note}</small></span></a>`;

  const root = document.createElement('div');
  root.className = 'dsw';
  root.innerHTML = `
    <div class="dsw__menu" id="dsw-menu" role="menu" aria-label="Homepage design options">
      <div class="dsw__title">Homepage design options</div>
      ${DESIGNS.map(opt).join('')}
    </div>
    <button class="dsw__btn" type="button" aria-expanded="false" aria-controls="dsw-menu" aria-label="Switch design, currently ${current.name}">
      <span class="dsw__badge">${current.id.toUpperCase()}</span>
      <span class="dsw__lbl"><small>Design</small>${current.name} · ${current.label}</span>
      <span class="dsw__chev" aria-hidden="true"></span>
    </button>`;
  document.body.appendChild(root);

  const btn = root.querySelector('.dsw__btn');
  const setOpen = open => { root.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', e => { e.stopPropagation(); setOpen(!root.classList.contains('is-open')); });
  document.addEventListener('click', e => { if (!root.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('is-open')) { setOpen(false); btn.focus(); } });

  // Inline list for footers
  document.querySelectorAll('[data-design-links]').forEach(el => {
    el.classList.add('dsw-links');
    el.innerHTML = `<span>Homepage designs:</span>` + DESIGNS.map(d =>
      `<a href="${d.href}" ${d === current ? 'aria-current="page"' : ''}>${d.name} · ${d.label}</a>`).join('');
  });
})();
