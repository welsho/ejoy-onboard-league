/* Babbo Natale in slitta con 3 renne, in pixel art. Nessuna dipendenza.
   var stop = EjoyBabbo.avvia({ogni, primo, dietroIn, dietroZ, davantiIn, davantiZ});
   Prova: aggiungere ?babbo=subito all'indirizzo. Sprite ripresi dal programma di Natale E-JOY. */
(function () {
  'use strict';

  // renna rivolta a sinistra: N naso, K occhio, R collare, Y campanella
  const REN = ['..D...D', '..DD.DD', '...DDD', '..MMMM', 'NMMKMM', '..MMMM', '...RYMMMMMMMMMW', '....MMMMMMMMMMMW', '....MLLLLLLLLMM'];
  const GAMBE = [['....MM......MM', '...MM........MM', '..MM..........MM'], ['.....MM....MM', '......MM..MM', '.....MM....MM']];
  // slitta con Babbo Natale e sacco dei doni, rivolta a sinistra
  const SLITTA = ['..........RRRW', '.........RRRRRRW', '........WWWWWWW.......gg.u', '........SKSSSS.......BBBBu', '.......WWWWSSS......BBBBBB', '.......WWWWWWR......BBYBBB',
    '..KRRRRRWWWRRRR.....BBYBBB', '......RRRRRRRRRR....BBBBBB', 'YY.CCCCCCCCCCCCCCCCCCCCCCCC', 'Y.CCYYYYYYYYYYYYYYYYYYYYYCC', 'Y.CCCCCCCCCCCCCCCCCCCCCCCCC', 'YY.CCCCCCCCCCCCCCCCCCCCCCC', '..Y..G...............G', '...YYYYYYYYYYYYYYYYYYYYYYYY'];
  const PAL = { D: '#7a4a22', M: '#b9743a', L: '#ecc58e', N: '#1d1d1b', K: '#1d1d1b', R: '#ff0011', Y: '#ffd84a', W: '#ffffff', S: '#ffc9a0', C: '#a8001a', B: '#9a6332', G: '#b1cace', g: '#22b05a', u: '#1fbcf0' };
  // tinta blu dei passaggi lontani
  const mix = (h, k) => { const n = parseInt(h.slice(1), 16), a = [n >> 16, n >> 8 & 255, n & 255], b = [30, 56, 170]; return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')'; };

  // mappa ASCII -> canvas a 1 px per quadretto, con contorno scuro
  function sprite(map, extra, lontano) {
    const w = Math.max(...map.map(l => l.length)) + 2, g = ['.'.repeat(w), ...map.map(l => ('.' + l).padEnd(w, '.')), '.'.repeat(w)];
    const pieno = (x, y) => g[y] && g[y][x] && g[y][x] !== '.';
    const c = document.createElement('canvas'); c.width = w; c.height = g.length; const x = c.getContext('2d');
    g.forEach((l, y) => [...l].forEach((ch, i) => {
      const k = ch !== '.' ? ch : (pieno(i - 1, y) || pieno(i + 1, y) || pieno(i, y - 1) || pieno(i, y + 1)) ? '#' : null; if (!k) return;
      const col = k === '#' ? (lontano ? '#06103f' : '#10142e') : extra[k] || PAL[k];
      x.fillStyle = lontano && k !== '#' ? mix(col, .42) : col; x.fillRect(i, y, 1, 1);
    }));
    return c;
  }
  const cache = {};
  const set = l => cache[l] || (cache[l] = {
    ren: [0, 1].map(f => sprite(REN.concat(GAMBE[f]), {}, l)),
    rud: [0, 1].map(f => sprite(REN.concat(GAMBE[f]), { N: '#ff2a2a' }, l)),
    sl: sprite(SLITTA, {}, l)
  });

  const OFF = [0, 18, 36, 54];                       // posizione (in quadretti) di 3 renne e slitta
  const larg = m => Math.max(...m.map(l => l.length)) + 2;
  const RW = larg(REN.concat(GAMBE[0])), SW = larg(SLITTA), SQUADRA = OFF[3] + SW;

  // punto di un quadretto della mappa (col, riga) sullo schermo, tenendo conto del verso
  const pt = (d, c, q, col, riga) => ({ x: q.left + ((d > 0 ? q.wc - 1 - (col + 1) : col + 1) + .5) * c, y: q.top + (riga + 1.5) * c });
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  // redini, renne e slitta nelle posizioni q = [{left, top, fr, wc}] (d: -1 verso sinistra, 1 verso destra)
  function squadra(ctx, q, c, d, lontano) {
    const S = set(lontano);
    const pts = [pt(d, c, q[3], 2, 6), pt(d, c, q[2], 3, 6), pt(d, c, q[1], 3, 6), pt(d, c, q[0], 3, 6)], z = Math.max(1, Math.round(c / 2));
    ctx.fillStyle = lontano ? mix('#ffd84a', .42) : '#ffd84a';
    for (let i = 0; i < 3; i++) {
      const a = pts[i], b = pts[i + 1], n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / z);
      for (let j = 0; j <= n; j++) ctx.fillRect(Math.round(a.x + (b.x - a.x) * j / n - z / 2), Math.round(a.y + (b.y - a.y) * j / n - z / 2), z, z);
    }
    q.forEach((s, k) => {
      const img = k === 3 ? S.sl : k === 0 ? S.rud[s.fr] : S.ren[s.fr], w = img.width * c, h = img.height * c;
      ctx.save();
      if (d > 0) { ctx.translate(s.left + w, s.top); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, w, h); }
      else ctx.drawImage(img, s.left, s.top, w, h);
      ctx.restore();
    });
  }

  // ---------- passaggi ----------
  const tra = (a, b) => a + Math.random() * (b - a);
  function nuovoPassaggio(n) {
    const davanti = n % 2 === 0;
    return {
      davanti, d: [-1, 1, 1, -1][n % 4], dur: davanti ? 5 : 7, t: 0, seme: Math.random() * 1000,
      y0: davanti ? tra(.15, .8) : tra(.1, .42), y1: davanti ? tra(.15, .8) : tra(.1, .42),   // frazioni dell'altezza
      a1: davanti ? tra(.04, .09) : tra(.02, .045), f1: tra(.7, 1.6), p1: tra(0, 6.28),
      a2: davanti ? tra(.012, .028) : tra(.008, .018), f2: tra(2.3, 4.8), p2: tra(0, 6.28)
    };
  }

  // quadretto (in px reali del canvas, sempre intero): la squadra occupa la quota voluta della larghezza
  function quadretto(P, cv) {
    const telefono = cv.width / (cv._dpr || 1) < 600;
    const quota = P.davanti ? (telefono ? .6 : .4) : (telefono ? .34 : .17);
    return Math.max(1, Math.round(cv.width * quota / SQUADRA));
  }

  // ognuno (renne e slitta) segue la linea irregolare nel punto in cui si trova
  function posa(P, t, c, W, H) {
    const v = t / P.dur, e = v + .035 * Math.sin(12.566 * v) + .012 * Math.sin(31.416 * v), len = SQUADRA * c;   // raffiche
    const X = P.d < 0 ? (W + c) + (-len - c - (W + c)) * e : -c + (W + len + 2 * c) * e;
    const amp = a => Math.min(a * H, a * W * .7);
    // su schermi alti e stretti la salita o discesa resta dolce, altrimenti la squadra si mette in diagonale
    const salita = Math.max(-.16 * W, Math.min(.16 * W, (P.y1 - P.y0) * H));
    const Y = x => {
      const u = P.d > 0 ? x / W : 1 - x / W;
      const y = P.y0 * H + salita * u + amp(P.a1) * Math.sin(6.283 * P.f1 * u + P.p1) + amp(P.a2) * Math.sin(6.283 * P.f2 * u + P.p2) + 1.8 * c * Math.sin(t * 4.3 + u * 7);
      return Math.max(10 * c, Math.min(H - 10 * c, y));
    };
    return OFF.map((o, k) => {
      const wc = k < 3 ? RW : SW, w = wc * c, left = P.d < 0 ? X + o * c : X - o * c - w, fr = Math.floor(t * 9 + k * .7) % 2;
      return { wc, fr, left: Math.round(left), top: Math.round(Y(left + w / 2) - 8 * c - (k < 3 && fr ? c : 0)) };
    });
  }

  const SCIA = 1.25, DT = .036;

  function disegna(ctx, P) {
    const cv = ctx.canvas, W = cv.width, H = cv.height, c = quadretto(P, cv), t = P.t, lontano = !P.davanti;
    ctx.imageSmoothingEnabled = false;
    // scia di scintille dorate dalla coda della slitta (legate all'istante di emissione: nessun tremolio)
    const z = c > 8 ? Math.round(c * .5) : c;
    for (let n = Math.floor(Math.min(t, P.dur) / DT); n >= 0 && n * DT >= t - SCIA; n--) {
      const te = n * DT, age = t - te, p = pt(P.d, c, posa(P, te, c, W, H)[3], 26, 10), m = n + P.seme, h = hash(m);
      const x = Math.round(p.x + (hash(m + .1) - .5) * c * 6), y = Math.round(p.y + (hash(m + .2) - .5) * c * 4 + age * age * 8 * c);
      let a = 1 - age / SCIA; if (Math.floor(age * 12 + h * 5) % 3 === 0) a *= .3;
      ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = h < .45 ? '#ffd84a' : h < .75 ? '#ffffff' : '#ffb21f';
      ctx.fillRect(x, y, z, z);
      if (hash(m + .3) > .6) { ctx.fillRect(x - z, y, z, z); ctx.fillRect(x + z, y, z, z); ctx.fillRect(x, y - z, z, z); ctx.fillRect(x, y + z, z, z); }
    }
    ctx.globalAlpha = 1;
    if (t > P.dur) return;
    const q = posa(P, t, c, W, H);
    squadra(ctx, q, c, P.d, lontano);
    // alone rosso pulsante del naso di Rudolph
    const nz = pt(P.d, c, q[0], 0, 4), lu = .55 + .45 * Math.sin(t * 9);
    ctx.fillStyle = 'rgba(255,40,40,' + (lontano ? .25 : .38) * lu + ')';
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
      if (Math.abs(dx) + Math.abs(dy) <= 2 && (dx || dy)) ctx.fillRect(Math.round(nz.x + (dx - .5) * c), Math.round(nz.y + (dy - .5) * c), c, c);
  }

  // ---------- avvio ----------
  let fermaPrecedente = null;

  function avvia(opz) {
    if (fermaPrecedente) fermaPrecedente();
    const o = Object.assign({ ogni: 20000, primo: 2500, dietroIn: document.body, dietroZ: -1, davantiIn: document.body, davantiZ: 2147483000 }, opz);
    if (new URLSearchParams(location.search).get('babbo') === 'subito') { o.primo = 300; o.ogni = 7000; }
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (calmo.matches) return function () {};

    const crea = (id, dove, z) => {
      const cv = document.createElement('canvas');
      cv.id = id; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:' + (dove === document.body ? 'fixed' : 'absolute') + ';inset:0;left:0;top:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;display:none;pointer-events:none;image-rendering:pixelated;z-index:' + z;
      dove.appendChild(cv);
      return cv;
    };
    const dietro = crea('ejoy-babbo-dietro', o.dietroIn, o.dietroZ), davanti = crea('ejoy-babbo-davanti', o.davantiIn, o.davantiZ);
    dietro.style.opacity = '.8';

    let attivi = [], timer = 0, raf = 0, prima = 0, n = 0, finito = false, prossimo = performance.now() + o.primo;

    function misura(cv) {                             // il canvas esiste (display) solo mentre serve
      cv.style.display = 'block';
      const dpr = window.devicePixelRatio || 1, w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      cv._dpr = dpr;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    }
    function pulisci(cv) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); cv.style.display = 'none'; }

    function giro(ora) {
      raf = 0;
      const dt = prima ? Math.min(.1, Math.max(0, (ora - prima) / 1000)) : 0; prima = ora;
      attivi.forEach(P => { P.t += dt; });
      const usati = new Set(attivi.map(P => P.davanti ? davanti : dietro));
      attivi = attivi.filter(P => P.t <= P.dur + SCIA);
      usati.forEach(cv => cv.getContext('2d').clearRect(0, 0, cv.width, cv.height));
      attivi.forEach(P => { const cv = P.davanti ? davanti : dietro; if (cv.width && cv.height) disegna(cv.getContext('2d'), P); });
      usati.forEach(cv => { if (!attivi.some(P => (P.davanti ? davanti : dietro) === cv)) pulisci(cv); });
      if (attivi.length) raf = requestAnimationFrame(giro); else prima = 0;
    }
    function parte() {
      const P = nuovoPassaggio(n++);
      misura(P.davanti ? davanti : dietro);
      attivi.push(P);
      prossimo = performance.now() + o.ogni; programma();
      if (!raf) raf = requestAnimationFrame(giro);
    }
    function programma() { clearTimeout(timer); timer = setTimeout(parte, Math.max(0, prossimo - performance.now())); }
    function sospendi() {
      clearTimeout(timer); cancelAnimationFrame(raf); raf = 0; prima = 0;
      attivi = []; pulisci(dietro); pulisci(davanti);
    }
    let resto = o.primo;
    function visibilita() {
      if (document.hidden) { resto = Math.max(0, prossimo - performance.now()); sospendi(); }
      else { prossimo = performance.now() + resto; programma(); }
    }
    function ridimensiona() { new Set(attivi.map(P => P.davanti ? davanti : dietro)).forEach(misura); }
    function stop() {
      if (finito) return; finito = true;
      sospendi();
      document.removeEventListener('visibilitychange', visibilita);
      window.removeEventListener('resize', ridimensiona);
      if (calmo.removeEventListener) calmo.removeEventListener('change', stop);
      dietro.remove(); davanti.remove();
      if (fermaPrecedente === stop) fermaPrecedente = null;
    }
    document.addEventListener('visibilitychange', visibilita);
    window.addEventListener('resize', ridimensiona);
    if (calmo.addEventListener) calmo.addEventListener('change', stop);
    if (!document.hidden) programma();
    fermaPrecedente = stop;
    return stop;
  }

  // _arte serve solo a chi genera la GIF (stessi sprite del sito)
  window.EjoyBabbo = { avvia, _arte: { squadra, pt, hash, OFF, RW, SW } };
})();
