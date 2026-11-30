/* AIIP — isometric maquette engine.
   Same projection and palette as the Figma Direction B model, so the coded
   hero and the icons match the designs one-to-one. */

const ISO = (() => {
  const f2 = (n) => n.toFixed(1);

  function scene(u = 10) {
    const shapes = [];
    const pts = [];
    const P = (x, y, z) => [(x - y) * 0.866 * u, (x + y) * 0.5 * u - z * u];
    const poly = (a, cls) => {
      a.forEach((p) => pts.push(p));
      return `<polygon class="${cls}" points="${a.map((p) => f2(p[0]) + ',' + f2(p[1])).join(' ')}"/>`;
    };
    const add = (k, s) => shapes.push({ k, s });

    // A box is one <g> so it can rise / lift as a unit. Faces: t(op) l(eft) r(ight).
    function box(x, y, z, w, d, h, opt = {}) {
      h = Math.max(h, 0.05);
      const t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
      const L = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
      const R = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
      const k = opt.k ?? x + w / 2 + y + d / 2 + z * 0.01;
      add(k, `<g class="${opt.cls || 'b'}"${opt.style ? ` style="${opt.style}"` : ''}>${poly(L, 'l')}${poly(R, 'r')}${poly(t, 't')}</g>`);
    }
    function cyl(cx, cy, z, r, h, opt = {}) {
      const [bx, by] = P(cx, cy, z);
      const [tx, ty] = P(cx, cy, z + h);
      const rx = r * 1.2247 * u, ry = r * 0.7071 * u;
      pts.push([bx - rx, by + ry], [tx + rx, ty - ry]);
      add(opt.k ?? cx + cy + z * 0.01,
        `<g class="${opt.cls || 'b'}"${opt.style ? ` style="${opt.style}"` : ''}><path class="l" d="M${f2(bx - rx)},${f2(ty)} L${f2(bx - rx)},${f2(by)} A${f2(rx)},${f2(ry)} 0 0 0 ${f2(bx + rx)},${f2(by)} L${f2(bx + rx)},${f2(ty)} Z"/><ellipse class="t" cx="${f2(tx)}" cy="${f2(ty)}" rx="${f2(rx)}" ry="${f2(ry)}"/></g>`);
    }
    function flat(x, y, w, d, cls, k = -500) {
      add(k, poly([P(x, y, 0), P(x + w, y, 0), P(x + w, y + d, 0), P(x, y + d, 0)], cls));
    }
    function tilt(x, y, w, d, h, cls) {
      add(x + y + d, poly([P(x, y, h), P(x + w, y, h), P(x + w, y + d, 0.2), P(x, y + d, 0.2)], cls));
    }
    function tree(x, y, s = 1, style = '') {
      const [a, b] = P(x, y, 0), [c, d] = P(x, y, 1.4 * s);
      pts.push([c - s * u, d - s * u]);
      add(x + y + 0.5, `<g class="tree"${style ? ` style="${style}"` : ''}><line x1="${f2(a)}" y1="${f2(b)}" x2="${f2(c)}" y2="${f2(d)}"/><circle cx="${f2(c)}" cy="${f2(d)}" r="${f2(0.9 * s * u)}"/></g>`);
    }
    function line(a, b, cls, k) {
      pts.push(a, b);
      add(k, `<line class="${cls}" x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}"/>`);
    }
    function svg(attrs = '', pad = 8) {
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const mx = Math.min(...xs) - pad, my = Math.min(...ys) - pad;
      const vw = Math.max(...xs) + pad - mx, vh = Math.max(...ys) + pad - my;
      shapes.sort((a, b) => a.k - b.k);
      return {
        markup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f2(mx)} ${f2(my)} ${f2(vw)} ${f2(vh)}" ${attrs}>${shapes.map((s) => s.s).join('')}</svg>`,
        // map a model coordinate to % of the svg box (for pins)
        pct: (x, y, z) => { const p = P(x, y, z); return [((p[0] - mx) / vw) * 100, ((p[1] - my) / vh) * 100]; },
      };
    }
    return { P, box, cyl, flat, tilt, tree, line, svg };
  }

  /* ---------- The park maquette (7 zones) ---------- */
  function park() {
    const S = scene(10);
    let i = 0;
    const st = () => `--i:${i++}`;
    const B = (z) => ({ cls: `b z-${z}`, style: st() });

    S.box(-4, -4, -2.5, 108, 78, 2.5, { cls: 'plinth', k: -3000 });
    [[-4, 26, 108, 3], [31, -4, 3, 58], [61.5, -4, 3, 58], [-4, 55, 108, 2.5]].forEach((r) => S.flat(...r, 'road', -900));
    const Z = [
      { id: 'A', x: 0, y: 0, w: 30, d: 25 }, { id: 'B', x: 35, y: 0, w: 25, d: 25 }, { id: 'C', x: 65, y: 0, w: 38, d: 25 },
      { id: 'D', x: 0, y: 30, w: 30, d: 24 }, { id: 'F', x: 35, y: 30, w: 25, d: 24 }, { id: 'G', x: 65, y: 30, w: 38, d: 24 },
      { id: 'E', x: 0, y: 58, w: 103, d: 15 },
    ];
    Z.forEach((z) => S.flat(z.x, z.y, z.w, z.d, `pad pad-${z.id}`, -700));

    // A — heavy industry
    S.box(1, 1, 0, 13, 9, 4, B('A')); S.box(16, 1, 0, 13, 9, 5.5, B('A')); S.box(1, 13, 0, 9, 11, 3, B('A'));
    [[15, 16], [21, 16], [27, 16], [15, 22], [21, 22], [27, 22]].forEach(([x, y]) => S.cyl(x, y, 0, 2.2, 3.5, B('A')));
    S.cyl(12, 11.6, 0, 0.6, 13, B('A'));
    // B — renewables
    S.box(36, 1, 0, 10, 8, 3.5, B('B')); S.box(48, 1, 0, 11, 8, 4.5, B('B'));
    for (let k = 0; k < 7; k++) S.box(36 + k * 3.4, 12, 0, 2.6, 11, 0.4, { cls: 'b solar z-B', style: st() });
    // C — SME & logistics
    for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) S.box(66 + a * 9.2, 2 + b * 11.5, 0, 7.5, 8.5, 2.5, B('C'));
    // D — agro
    for (let k = 0; k < 5; k++) S.cyl(3 + k * 5.5, 33, 0, 1.9, 6.5, B('D'));
    S.box(1, 38, 0, 14, 7, 3, B('D')); S.box(18, 38, 0, 11, 14, 2.5, B('D')); S.box(1, 47, 0, 14, 6, 2, B('D'));
    // F — innovation
    S.box(36, 31, 0, 8, 8, 10, B('F')); S.box(47, 31, 0, 12, 7, 5, B('F')); S.box(36, 42, 0, 7, 11, 6, B('F'));
    S.box(46, 41, 0, 6, 6, 14, B('F')); S.box(54, 41, 0, 5, 12, 4, B('F'));
    // G — commercial
    S.box(66, 31, 0, 9, 9, 17, B('G')); S.box(78, 31, 0, 9, 9, 12, B('G')); S.box(90, 31, 0, 10, 9, 8, B('G'));
    S.box(66, 43, 0, 15, 10, 4, B('G')); S.box(84, 43, 0, 16, 10, 5.5, B('G'));
    // E — residential
    for (let k = 0; k < 13; k++) { S.box(2 + k * 7.8, 59.5, 0, 4.5, 4.5, 1.6, B('E')); S.box(2 + k * 7.8, 66, 0, 4.5, 4.5, 1.6, B('E')); }
    // landscape
    for (let k = 0; k < 13; k++) S.tree(8.2 + k * 7.8, 62.8, 0.8, st());
    for (let x = 1; x < 103; x += 5.5) S.tree(x, 58.1, 0.6, st());
    for (let y = 1; y < 54; y += 5) { S.tree(30, y, 0.55, st()); S.tree(63.5, y, 0.55, st()); }

    const out = S.svg('class="park" preserveAspectRatio="xMidYMid meet" aria-hidden="true"', 14);
    // pin anchors (top of each zone's tallest block)
    const anchors = {
      A: out.pct(15, 12, 13), B: out.pct(47, 6, 5), C: out.pct(84, 8, 3), D: out.pct(6, 33, 7),
      E: out.pct(40, 62, 2), F: out.pct(49, 44, 14), G: out.pct(70, 35, 17),
    };
    return { markup: out.markup, anchors };
  }

  /* ---------- Maquette icons (Direction C icons, rebuilt for B) ---------- */
  const ICONS = {
    A: (S) => { S.cyl(5, 5, 0, 3.2, 4); S.cyl(13, 5, 0, 3.2, 4, { cls: 'b g' }); S.box(2, 10, 0, 10, 5, 3); S.cyl(17, 12, 0, 0.6, 12); },
    B: (S) => { for (let i = 0; i < 4; i++) S.tilt(1 + i * 4, 1, 3, 9, 1.5, 'panel'); S.box(1, 12, 0, 10, 3.5, 2.4); S.box(14, 11, 0, 5, 4.5, 3, { cls: 'b g' }); },
    C: (S) => { for (let i = 0; i < 3; i++) S.box(1 + i * 7, 1, 0, 5.5, 11, 2.6); S.box(2, 13.2, 0, 3.2, 1.6, 1.6, { cls: 'b g' }); S.box(9, 13.2, 0, 3.2, 1.6, 1.6, { cls: 'b c' }); },
    D: (S) => { for (let i = 0; i < 3; i++) S.cyl(3 + i * 5, 4, 0, 2, 7); S.box(2, 9, 0, 12, 6, 3, { cls: 'b g' }); S.tree(18, 3, 0.9); S.tree(18, 8, 0.9); S.tree(18, 13, 0.9); },
    E: (S) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) S.box(1 + i * 7, 1 + j * 8, 0, 4.5, 4.5, 2, i === 1 && j === 0 ? { cls: 'b g' } : {}); for (let i = 0; i < 3; i++) S.tree(5.8 + i * 7, 6.5, 0.7); },
    F: (S) => { S.box(2, 2, 0, 6, 6, 10); S.box(10, 2, 0, 8, 5, 5, { cls: 'b g' }); S.box(10, 9, 0, 8, 5, 3); S.box(2, 10, 0, 6, 5, 2); S.tree(17, 15.5, 0.6); },
    G: (S) => { S.box(1, 1, 0, 6, 6, 14); S.box(9, 1, 0, 6, 6, 10, { cls: 'b g' }); S.box(1, 9, 0, 6, 6, 7); S.box(9, 9, 0, 9, 6, 4); },
    build: (S) => {
      for (let f = 0; f < 3; f++) { S.box(2, 2, f * 2, 9, 9, 1.5, { k: 100 + f }); S.box(2, 2, f * 2 + 1.5, 9, 9, 0.5, { cls: 'b c', k: 100.5 + f }); }
      for (let f = 3; f < 5; f++) [[2, 2], [10.4, 2], [2, 10.4], [10.4, 10.4]].forEach(([x, y]) => S.box(x, y, f * 2, 0.6, 0.6, 2, { cls: 'b g', k: 110 + f + (x + y) * 0.01 }));
      S.box(2, 2, 9.7, 9, 9, 0.3, { k: 120 });
      const P = S.P, H = 16;
      for (let z = 0; z < H; z += 2) S.box(14.5, 4.5, z, 1, 1, 2, { cls: 'b c', k: 200 + z * 0.01 });
      S.line(P(8, 5, H + 0.5), P(26, 5, H + 0.5), 'crane', 300); S.line(P(8, 5, H + 0.5), P(15, 5, H + 3.5), 'crane thin', 300);
      S.line(P(26, 5, H + 0.5), P(15, 5, H + 3.5), 'crane thin', 300); S.line(P(23, 5, H + 0.5), P(23, 5, H - 5), 'ln', 301);
      S.box(22.2, 4.2, H - 6.2, 1.6, 1.6, 1.2, { cls: 'b g hook', k: 302 });
    },
    gas: (S) => {
      S.cyl(5, 11, 0, 3.4, 4.5); for (let i = 0; i < 4; i++) S.box(1 + i * 5, 2, 0, 0.6, 0.6, 3, { k: 10 + i });
      S.box(1, 1.8, 3, 19, 1, 0.5, { cls: 'b g', k: 20 }); S.box(1, 3.4, 1.8, 19, 0.8, 0.8, { cls: 'b c', k: 19 }); S.box(12, 9, 0, 7, 6, 2.5);
    },
    power: (S) => {
      S.box(2, 2, 0, 8, 6, 3); for (let i = 0; i < 3; i++) S.box(2.6 + i * 2.6, 9, 0, 1.8, 1.8, 2.2, { cls: 'b g' });
      const P = S.P; [[15, 3], [15, 13]].forEach(([x, y], i) => { S.box(x, y, 0, 0.8, 0.8, 10, { k: 50 + i }); S.box(x - 2, y, 8.6, 4.8, 0.6, 0.5, { k: 51 + i }); });
      S.line(P(13.2, 3.4, 9.1), P(13.2, 13.4, 9.1), 'ln', 60); S.line(P(17.6, 3.4, 9.1), P(17.6, 13.4, 9.1), 'ln', 60);
    },
    port: (S) => {
      const C = ['b g', 'b', 'b c', 'b', 'b g', 'b'];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) S.box(1 + i * 4.2, 1 + j * 2.6, 0, 4, 2.4, 1.8, { cls: C[i * 2 + j] });
      S.box(1, 1, 1.8, 4, 2.4, 1.8, { cls: 'b c', k: 20 }); S.box(5.2, 3.6, 1.8, 4, 2.4, 1.8, { k: 21 });
      [[14, 1], [20, 1], [14, 12], [20, 12]].forEach(([x, y]) => S.box(x, y, 0, 0.8, 0.8, 9, { k: 40 + (x + y) * 0.01 }));
      S.box(13.6, 0.6, 9, 7.6, 12.4, 0.9, { cls: 'b g', k: 60 }); S.box(16, 8, 0, 2, 4, 1.4, { cls: 'b c' });
    },
    road: (S) => {
      S.box(-1, 6, 0, 22, 5, 0.1, { cls: 'b k', k: 1 }); const P = S.P;
      S.line(P(-1, 8.5, 0.15), P(21, 8.5, 0.15), 'dash', 2);
      S.box(4, 6.6, 0.1, 3, 1.6, 1.3, { cls: 'b g', k: 10 }); S.box(13, 8.9, 0.1, 3.4, 1.6, 1.6, { k: 11 });
      for (let i = 0; i < 5; i++) { S.tree(1 + i * 4.5, 3.5, 0.7); S.tree(1 + i * 4.5, 14, 0.7); }
    },
  };
  function icon(id) {
    const S = scene(10);
    S.box(-1, -1, -1.2, 22, 18, 1.2, { cls: 'plinth', k: -99 });
    ICONS[id](S);
    return S.svg('class="ico" aria-hidden="true"', 4).markup;
  }

  return { park, icon };
})();
