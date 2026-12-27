/* E-JOY · versione di Natale.
   Si accende da sola fino al 6 gennaio 2027 compreso (ora di Roma), poi non fa più nulla.
   Dal 30 dicembre il cappello di Marco diventa quello da festa e partono i fuochi d'artificio (fuochi.js).
   Prove: ?natale=1 forza acceso, ?natale=0 spento, ?natale_oggi=AAAA-MM-GG finge la data, ?capodanno=1 forza la festa.
   Per toglierla del tutto: cancellare la cartella natale/ e le righe <script src="natale/natale.js"> nelle pagine. */
(function () {
  'use strict';
  var FINE = '2027-01-06', CAPODANNO = '2026-12-30';
  var script = document.currentScript;
  if (!script || window.EjoyNatale) return;
  var q = new URLSearchParams(location.search);

  function oggiARoma() {
    var p = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return p.year + '-' + p.month + '-' + p.day;
  }
  var prova = q.get('natale_oggi');
  var oggi = /^\d{4}-\d{2}-\d{2}$/.test(prova || '') ? prova : oggiARoma();
  var forza = q.get('natale');
  if (forza === '0') return;
  if (forza !== '1' && oggi > FINE) return;
  // dal 30 dicembre: cappello da festa e fuochi; neve, lucine e slitta restano fino al 6
  var FESTA = q.get('capodanno') === '1' || oggi >= CAPODANNO;
  window.EjoyNatale = true;
  // le pagine che hanno già neve e lucine nel loro CSS le mostrano solo con questa classe
  document.documentElement.classList.add('natale');

  var base = script.src.replace(/[^\/]*(\?.*)?$/, '');
  var gioco = script.getAttribute('data-pagina') === 'gioco';
  var awards = script.getAttribute('data-pagina') === 'awards';
  var fermo = window.matchMedia('(prefers-reduced-motion: reduce)');

  function avvia() {
    var stage = gioco ? document.getElementById('stage') : null;
    var fondo = stage ? document.getElementById('sfondo') || stage : document.body;
    if (stage) stage.classList.add('nv-gioco');

    // la neve che cade: non dove la pagina ha già la sua (programma, giochi)
    if (stage || !document.querySelector('.neve')) neve(fondo, stage);
    if (!stage) { lucine(); cappello(); posata(); }
    babbo(stage, fondo);
    if (FESTA) fuochi(stage, fondo);
  }

  /* ---------- neve che cade, dietro ai contenuti ---------- */
  function neve(dove, stage) {
    var c = document.createElement('canvas'), x = c.getContext('2d');
    c.className = 'nv-neve'; c.setAttribute('aria-hidden', 'true');
    dove.appendChild(c);
    var W = 0, H = 0, fiocchi = [], raf = 0, prima = 0;
    var taglie = stage ? [4, 6, 9] : [2, 4, 6];

    function nuovo() {
      var t = Math.random(), k = t < 0.55 ? 0 : t < 0.88 ? 1 : 2;
      return { x: Math.random() * W, y: Math.random() * H, s: taglie[k],
        v: (18 + k * 14 + Math.random() * 10) * (stage ? 1.6 : 1),
        a: 6 + Math.random() * 16, f: Math.random() * 6.28, o: 0.45 + k * 0.2 };
    }
    function misura() {
      W = stage ? 1920 : c.clientWidth || innerWidth;
      H = stage ? 1080 : c.clientHeight || innerHeight;
      c.width = W; c.height = H;
      var n = stage ? 130 : Math.max(35, Math.min(140, Math.round(W * H / 11000)));
      if (fermo.matches) n = Math.round(n / 3);
      fiocchi = [];
      for (var i = 0; i < n; i++) fiocchi.push(nuovo());
      disegna(0);
    }
    function disegna(dt) {
      x.clearRect(0, 0, W, H);
      x.fillStyle = '#fff';
      for (var i = 0; i < fiocchi.length; i++) {
        var p = fiocchi[i];
        p.y += p.v * dt; p.f += dt;
        if (p.y > H) { p.y = -p.s; p.x = Math.random() * W; }
        x.globalAlpha = p.o;
        var px = Math.round(p.x + Math.sin(p.f) * p.a), py = Math.round(p.y), u = p.s / 2;
        if (p.s === taglie[2]) { x.fillRect(px + u / 2, py - u / 2, u, u * 3); x.fillRect(px - u / 2, py + u / 2, u * 3, u); } // fiocco a croce
        else x.fillRect(px, py, p.s, p.s);
      }
      x.globalAlpha = 1;
    }
    function giro(t) {
      var dt = prima ? Math.min(0.05, (t - prima) / 1000) : 0;
      prima = t; disegna(dt); raf = requestAnimationFrame(giro);
    }
    function regola() {
      cancelAnimationFrame(raf); prima = 0;
      if (!document.hidden && !fermo.matches) raf = requestAnimationFrame(giro);
    }
    var lw = 0;
    addEventListener('resize', function () {
      // sul telefono la barra degli indirizzi cambia l'altezza scorrendo: si rifà solo se serve
      if (!stage && (c.clientWidth !== lw || Math.abs(c.clientHeight - H) > 120)) { lw = c.clientWidth; misura(); }
    });
    document.addEventListener('visibilitychange', regola);
    if (fermo.addEventListener) fermo.addEventListener('change', function () { misura(); regola(); });
    requestAnimationFrame(function () { misura(); lw = c.clientWidth; regola(); });
  }

  /* ---------- neve posata sul bordo alto di tasti e riquadri ---------- */
  var SU = '.btn, .join, .steps li, .rule, summary, .round, .social a, .prossima, .giorno, .tolink, .ospite, .gioco, .lega';

  // E-JOY Awards (giochi/ejoy-awards/): solo pulsanti principali e riquadri grandi, mai le schede dei candidati.
  // La pagina può segnare altri elementi con l'attributo data-neve, o escluderne con data-neve="no".
  var SU_AWARDS = '.btn, button.grande, .grande[href], .riquadro, .ea-btn, .ea-riquadro, .ea-scheda, [data-neve]';
  var U = 3; // lato del pixel della neve

  function posata() {
    var seme = 7;
    var ro = window.ResizeObserver ? new ResizeObserver(function (voci) { voci.forEach(function (v) { copri(v.target); }); }) : null;
    function metti(el) {
      if (el.nvCap) { if (el.nvCap.parentNode !== el) { el.appendChild(el.nvCap); copri(el); } return; } // ridisegnato dalla pagina
      if (el.getAttribute('data-neve') === 'no') return;
      var cs = getComputedStyle(el);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') return; // si taglierebbe: meglio niente
      if (cs.position === 'static') el.style.position = 'relative';
      var c = document.createElement('canvas');
      c.className = 'nv-cap'; c.setAttribute('aria-hidden', 'true'); c.width = c.height = 0;
      el.appendChild(c);
      el.nvCap = c; el.nvSeme = seme += 977;
      if (ro) ro.observe(el, { box: 'border-box' }); else copri(el);
    }
    function tutti() { [].forEach.call(document.querySelectorAll(awards ? SU_AWARDS : SU), metti); }
    tutti();
    // negli Awards le schermate le crea il gioco: si ripassa quando cambia il contenuto
    if (awards && window.MutationObserver) {
      var attesa = 0;
      new MutationObserver(function () {
        if (!attesa) attesa = requestAnimationFrame(function () { attesa = 0; tutti(); });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  function copri(el) {
    var c = el.nvCap, w = el.offsetWidth;
    if (!c || !w) return;
    var cs = getComputedStyle(el), bt = parseFloat(cs.borderTopWidth) || 0, bl = parseFloat(cs.borderLeftWidth) || 0;
    var orlo = 4, h = 12; // riga "orlo" = bordo alto dell'elemento
    c.style.left = -bl + 'px'; c.style.top = -(bt + orlo * U) + 'px';
    var n = Math.floor(w / U);
    if (c.width === n) return;
    c.width = n; c.height = h;
    c.style.width = n * U + 'px'; c.style.height = h * U + 'px';
    var s = el.nvSeme;
    function caso() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var x = c.getContext('2d'), grande = w > 420, i;
    var base = grande ? 3 : 2; // quadretti di neve sopra il bordo

    // cappetta: strato pieno con qualche cunetta larga, a gradini di un quadretto
    var sopra = [], sotto = [];
    for (i = 0; i < n; i++) { sopra[i] = base; sotto[i] = 1; }
    for (var k = Math.max(2, Math.round(n / 26)); k > 0; k--) {
      var largo = 8 + Math.floor(caso() * (grande ? 18 : 8)), da = Math.floor(caso() * Math.max(1, n - largo));
      for (i = da; i < Math.min(n, da + largo); i++) sopra[i] = Math.min(orlo, base + 1);
    }
    // piccole sbavature sotto il bordo
    for (k = Math.round(n / 14); k > 0; k--) {
      var p = Math.floor(caso() * n), l = 3 + Math.floor(caso() * 4);
      for (i = p; i < Math.min(n, p + l); i++) sotto[i] = 2;
    }
    // estremità arrotondate
    [[0, 1], [1, 2], [2, 3]].forEach(function (e) {
      [e[0], n - 1 - e[0]].forEach(function (q) { sopra[q] = Math.min(sopra[q], e[1]); sotto[q] = Math.min(sotto[q], 1); });
    });
    for (i = 0; i < n; i++) {
      x.fillStyle = '#fff'; x.fillRect(i, orlo - sopra[i], 1, sopra[i] + sotto[i]);
      x.fillStyle = '#b1cace'; x.fillRect(i, orlo + sotto[i], 1, 1);
    }

    // 2-4 ghiaccioli, uno per settore così non si ammucchiano
    var quanti = w < 170 ? 2 : w < 480 ? 3 : 4, settore = (n - 8) / quanti;
    for (k = 0; k < quanti; k++) {
      var gx = 3 + Math.floor(k * settore + caso() * Math.max(1, settore - 3));
      var lungo = (grande ? 3 : 2) + Math.floor(caso() * 3), y = orlo + sotto[gx];
      x.fillStyle = '#fff'; x.fillRect(gx, y, 2, lungo - 1); x.fillRect(gx, y + lungo - 1, 1, 1);
      x.fillStyle = '#b1cace'; x.fillRect(gx + 1, y, 1, lungo - 1); x.fillRect(gx, y + lungo, 1, 1);
    }
  }

  /* ---------- cappello di Babbo Natale sulla testa di Marco ---------- */
  function cappello() {
    var img = document.querySelector('.hero .photo img[src$="marco.png"]');
    if (!img) return;
    if (FESTA) return cappelloFesta(img);
    var W = 80, H = 56, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = W; c.height = H; c.className = 'nv-cappello';
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Cappello di Babbo Natale');

    // forme in coordinate "dritte", poi inclinate come la testa (lato destro più in alto)
    var ang = -9 * Math.PI / 180, co = Math.cos(ang), si = Math.sin(ang), CX = 34, CY = 44;
    function dentro(p, px, py) {
      var si_ = false;
      for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) si_ = !si_;
      }
      return si_;
    }
    var cono = [[8, 42], [12, 29], [18, 18], [27, 10], [38, 7], [49, 9], [58, 15], [66, 24], [71, 34], [70, 40], [65, 39], [60, 31], [55, 27], [58, 34], [60, 42]];
    var luce = [[14, 36], [18, 24], [27, 14], [36, 11], [30, 18], [23, 28], [20, 37]];
    var ombra = [[55, 27], [58, 34], [60, 42], [47, 42], [50, 30], [45, 20], [55, 18], [64, 27], [70, 36], [66, 39], [60, 31]];
    function colore(px, py) {
      var dx = px - CX, dy = py - CY;
      var u = CX + dx * co + dy * si, v = CY - dx * si + dy * co;
      // pompon
      var r = Math.hypot(u - 71, v - 44);
      if (r < 7.2) return (u - 71) + (v - 44) > 4 ? '#b1cace' : '#fff';
      // pelliccia
      var onda = Math.sin(u * 0.9) * 1.1;
      if (u > 3 && u < 62 && v > 39 + onda && v < 51 + onda * 0.6) {
        var fine = Math.min(u - 3, 62 - u);
        if (fine > 3 || Math.abs(v - 45) < 3 + fine) {
          if (v > 47.5) return '#b1cace';
          return ((Math.floor(u) * 7 + Math.floor(v) * 13) % 23 === 0) ? '#b1cace' : '#fff';
        }
      }
      if (dentro(cono, u, v)) return dentro(ombra, u, v) ? '#c8000e' : dentro(luce, u, v) ? '#ff535c' : '#ff0011';
      return null;
    }
    var g = [], i, j;
    for (j = 0; j < H; j++) { g[j] = []; for (i = 0; i < W; i++) g[j][i] = colore(i + 0.5, j + 0.5); }
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
      var col = g[j][i];
      if (!col && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return g[j + d[1]] && g[j + d[1]][i + d[0]]; })) col = '#1d1d1b';
      if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); }
    }
    img.parentNode.classList.add('nv-marco');
    img.parentNode.appendChild(c);
  }

  /* ---------- dal 30 dicembre: cappello da festa a cono, a pixel (come nel programma di Capodanno) ---------- */
  function cappelloFesta(img) {
    var M = ['.....WWW.....', '....WWWWW....', '.....WWW.....', '......C......', '.....CCD.....', '.....YYY.....', '....CCCDD....', '....CCCDD....',
      '...YYYYYYY...', '...CCCCCDD...', '..CCCCCCDDD..', '..YYYYYYYYY..', '.CCCCCCCDDDD.', '.CCCCCCCDDDD.', 'IIIIIIIIIIIII'];
    var PAL = { C: '#0064ff', D: '#0047d8', Y: '#ffd84a', W: '#fff', I: '#ff535c' };
    var c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = M[0].length + 2; c.height = M.length + 2; c.className = 'nv-cappello nv-festa';
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Cappello da festa');
    function pieno(i, j) { return !!(M[j] && M[j][i] && M[j][i] !== '.'); }
    for (var j = -1; j <= M.length; j++) for (var i = -1; i <= M[0].length; i++) {
      var k = pieno(i, j) ? PAL[M[j][i]] : (pieno(i - 1, j) || pieno(i + 1, j) || pieno(i, j - 1) || pieno(i, j + 1)) ? '#1d1d1b' : null;
      if (k) { x.fillStyle = k; x.fillRect(i + 1, j + 1, 1, 1); }
    }
    img.parentNode.classList.add('nv-marco');
    img.parentNode.appendChild(c);
  }

  /* ---------- lucine sotto la testata, dove non ci sono già ---------- */
  function lucine() {
    var top = document.querySelector('header.top');
    if (!top || top.querySelector('.lucine')) return;
    var d = document.createElement('div');
    d.className = 'nv-lucine'; d.setAttribute('aria-hidden', 'true');
    top.appendChild(d);
  }

  /* ---------- Babbo Natale in slitta (babbo.js) ---------- */
  function babbo(stage, fondo) {
    var s = document.createElement('script');
    s.src = base + 'babbo.js';
    s.onload = function () {
      try {
        window.EjoyBabbo.avvia({ ogni: 20000, primo: 2500,
          dietroIn: fondo, dietroZ: stage ? 1 : -1,
          davantiIn: stage || document.body, davantiZ: stage ? 80 : 60 });
      } catch (e) { /* senza Babbo il sito funziona lo stesso */ }
    };
    s.onerror = function () { s.remove(); };
    document.body.appendChild(s);
  }

  /* ---------- dal 30 dicembre: fuochi d'artificio a raffiche (fuochi.js), davanti e dietro come la slitta ---------- */
  function fuochi(stage, fondo) {
    var s = document.createElement('script');
    s.src = base + 'fuochi.js';
    s.onload = function () {
      try {
        window.EjoyFuochi.avvia({ primo: 6000, dietroIn: fondo, dietroZ: stage ? 1 : -1,
          davantiIn: stage || document.body, davantiZ: stage ? 80 : 60 });
      } catch (e) { /* senza fuochi il sito funziona lo stesso */ }
    };
    s.onerror = function () { s.remove(); };
    document.body.appendChild(s);
  }

  // il foglio di stile prima di tutto, così le misure sono giuste
  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = base + 'natale.css';
  css.onload = function () {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
    else avvia();
  };
  document.head.appendChild(css);
})();
