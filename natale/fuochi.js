/* Fuochi d'artificio in pixel art, a raffiche irregolari, alternate davanti e dietro ai contenuti. Nessuna dipendenza.
   var stop = EjoyFuochi.avvia({primo, dietroIn, dietroZ, davantiIn, davantiZ});
   Prova: aggiungere ?fuochi=subito all'indirizzo. Stessi fuochi del programma di Capodanno E-JOY. */
(function () {
  'use strict';

  // [colore, chiaro, scuro] dalla palette E-JOY
  const TAV = [['#ffd84a', '#fff6c2', '#c98a12'], ['#1fbcf0', '#d6f6ff', '#0064ff'], ['#ff535c', '#ffd6d8', '#ff0011'], ['#a45cff', '#ead8ff', '#7430d6'],
    ['#19c45a', '#d2ffe0', '#0e8a3c'], ['#ffffff', '#ffffff', '#7f95b0'], ['#ff7ab8', '#ffe0ef', '#e0428d']];
  const TIPI = ['peonia', 'anello', 'salice', 'doppio', 'peonia'];
  const tra = (a, b) => a + Math.random() * (b - a);
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  // un fuoco: parte dopo "ritardo" secondi, sale col razzo e scoppia
  function nuovo(cv, davanti, ritardo) {
    const W = cv.width, H = cv.height, m = Math.min(W, H), tipo = TIPI[Math.random() * TIPI.length | 0];
    const n = tipo === 'anello' ? 48 : tipo === 'salice' ? 60 : 76, P = [];
    for (let k = 0; k < n; k++) P.push({ a: (k + Math.random() * .5) / n * 6.283, s: tipo === 'anello' ? tra(.95, 1.03) : tra(.45, 1), c: Math.random() < .25 ? 1 : 0 });
    if (tipo === 'doppio') for (let k = 0; k < 22; k++) P.push({ a: (k + .5) / 22 * 6.283, s: .5, c: 2 });
    const x = W * tra(.12, .88);
    return {
      t: -ritardo, davanti, tipo, P, x, y: H * (davanti ? tra(.2, .68) : tra(.1, .55)), x0: x + W * tra(-.08, .08),
      rise: tra(.6, .95), life: tipo === 'salice' ? 2.6 : tra(1.5, 2), seme: Math.random() * 1000,
      rad: m * (davanti ? tra(.15, .23) : tra(.12, .2)), g: H * (tipo === 'salice' ? .085 : .04),
      z: Math.max(2, Math.round(m / (davanti ? 150 : 210))), tr: tipo === 'salice' ? 9 : 5,
      col: tipo === 'salice' ? TAV[0] : TAV[Math.random() * TAV.length | 0], col2: TAV[Math.random() * TAV.length | 0]
    };
  }
  const durata = f => f.rise + f.life + .25;

  function disegna(ctx, f) {
    const H = ctx.canvas.height, z = f.z, t = f.t;
    const px = (x, y, s, a, col) => {
      if (a <= 0) return;
      ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col;
      ctx.fillRect(Math.round(x / z) * z - (s >> 1), Math.round(y / z) * z - (s >> 1), s, s);
    };
    if (t < 0) return;
    if (t < f.rise) {                                  // salita del razzo con la scia
      const u = t / f.rise;
      for (let k = 0; k < 9; k++) {
        const uk = u - k * .018; if (uk < 0) break;
        const e = 1 - (1 - uk) * (1 - uk);
        px(f.x0 + (f.x - f.x0) * e + (k ? (hash(k + t * 7 + f.seme) - .5) * z : 0), H + 20 + (f.y - H - 20) * e + k * z * .25,
          k ? Math.max(2, z - 2) : z, 1 - k / 9, k ? '#ffb21f' : '#fff');
      }
      ctx.globalAlpha = 1;
      return;
    }
    const age = t - f.rise;
    if (age < .12) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]])
      px(f.x + dx * z, f.y + dy * z, z, 1 - age / .12, '#fff');   // lampo
    for (let i = 0; i < f.P.length; i++) {
      const p = f.P[i];
      for (let j = 0; j <= f.tr; j++) {
        const ag = age - j * .03; if (ag < 0) break;
        let a = 1 - Math.pow(age / f.life, 2); if (a <= 0) break;
        a *= 1 - j / (f.tr + 1);
        if (age > f.life * .5 && hash(i * 7.13 + Math.floor(age * 15) + f.seme) < .4) a *= .15;   // scintillio finale
        const d = f.rad * p.s * (1 - Math.exp(-3.2 * ag)), pal = p.c === 2 ? f.col2 : f.col;
        px(f.x + Math.cos(p.a) * d, f.y + Math.sin(p.a) * d + f.g * ag * ag, j ? Math.max(2, z - 2) : z, a,
          j ? pal[2] : (age < .25 || p.c === 1 ? pal[1] : pal[0]));
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---------- avvio ----------
  let fermaPrecedente = null;

  function avvia(opz) {
    if (fermaPrecedente) fermaPrecedente();
    const o = Object.assign({ primo: 4000, pausa: [9000, 24000], dietroIn: document.body, dietroZ: -1, davantiIn: document.body, davantiZ: 2147483000 }, opz);
    if (new URLSearchParams(location.search).get('fuochi') === 'subito') { o.primo = 300; o.pausa = [3500, 6000]; }
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (calmo.matches) return function () {};

    const crea = (id, dove, z) => {
      const cv = document.createElement('canvas');
      cv.id = id; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:' + (dove === document.body ? 'fixed' : 'absolute') + ';inset:0;left:0;top:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;display:none;pointer-events:none;image-rendering:pixelated;z-index:' + z;
      dove.appendChild(cv);
      return cv;
    };
    const dietro = crea('ejoy-fuochi-dietro', o.dietroIn, o.dietroZ), davanti = crea('ejoy-fuochi-davanti', o.davantiIn, o.davantiZ);
    dietro.style.opacity = '.85';

    let attivi = [], timer = 0, raf = 0, prima = 0, n = 0, finito = false, prossimo = performance.now() + o.primo;
    const tela = f => f.davanti ? davanti : dietro;

    function misura(cv) {                             // il canvas esiste (display) solo mentre serve
      cv.style.display = 'block';
      const dpr = window.devicePixelRatio || 1, w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    }
    function pulisci(cv) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); cv.style.display = 'none'; }

    function giro(ora) {
      raf = 0;
      const dt = prima ? Math.min(.1, Math.max(0, (ora - prima) / 1000)) : 0; prima = ora;
      attivi.forEach(f => { f.t += dt; });
      const usati = new Set(attivi.map(tela));
      attivi = attivi.filter(f => f.t <= durata(f));
      usati.forEach(cv => cv.getContext('2d').clearRect(0, 0, cv.width, cv.height));
      attivi.forEach(f => { const cv = tela(f); if (cv.width && cv.height) disegna(cv.getContext('2d'), f); });
      usati.forEach(cv => { if (!attivi.some(f => tela(f) === cv)) pulisci(cv); });
      if (attivi.length) raf = requestAnimationFrame(giro); else prima = 0;
    }
    // una raffica di 2-4 fuochi, a volte davanti e a volte dietro, poi una pausa sempre diversa
    function parte() {
      const lato = n++ % 2 === 0 ? Math.random() < .7 : Math.random() < .3, cv = lato ? davanti : dietro;
      misura(cv);
      let rit = 0;
      for (let k = 2 + Math.floor(Math.random() * 3); k > 0; k--) { attivi.push(nuovo(cv, lato, rit)); rit += tra(.25, .8); }
      prossimo = performance.now() + tra(o.pausa[0], o.pausa[1]); programma();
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
    function ridimensiona() { new Set(attivi.map(tela)).forEach(misura); }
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

  window.EjoyFuochi = { avvia };
})();
