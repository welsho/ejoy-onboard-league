/* E-JOY · il riquadro dei video di YouTube in basso a destra.
   Uso: <script src="video/video.js" data-video="league|awards|personaggi" defer></script> · che cosa mostrare sta in config.js.
   - Parte da solo senza audio (i browser bloccano l'audio finché non si tocca la pagina).
   - Sul telefono parte ridotto a una striscia: il video parte quando la si apre. Sul computer parte aperto, anche nel gioco.
   - Cambiando pagina, il video in riproduzione riprende dallo stesso punto; «awards» mostra sempre il suo video.
   - Video vuoto = riquadro «Iscriviti al canale». Nelle pagine aperte come file non compare. */
(function () {
  'use strict';
  var script = document.currentScript;
  if (!script || window.EjoyVideo || location.protocol === 'file:') return;
  window.EjoyVideo = true;

  var pagina = script.getAttribute('data-video') || 'league';
  var base = script.src.replace(/[^\/]*(\?.*)?$/, '');
  var KEY = 'ejoy_video_in_corso';

  function carica(tag, attr, poi, errore) {
    var el = document.createElement(tag), k;
    for (k in attr) el[k] = attr[k];
    el.onload = poi; el.onerror = errore || null;
    document.head.appendChild(el);
  }
  // prima lo stile e la configurazione, poi il riquadro
  carica('link', { rel: 'stylesheet', href: base + 'video.css' }, function () {
    if (window.EJOY_YT) return monta();
    carica('script', { src: base + 'config.js' }, monta);
  });

  function conYouTube(fn, errore) {
    if (window.YT && window.YT.Player) return fn();
    var prec = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prec) prec(); fn(); };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) carica('script', { src: 'https://www.youtube.com/iframe_api' }, null, errore);
  }

  function monta() {
    var Y = window.EJOY_YT, dati = Y && Y.pagine && Y.pagine[pagina];
    if (!dati || document.getElementById('ey-video')) return;
    var lista = dati.playlist || '', suo = dati.video || '';
    var iscrizione = !lista && !suo;   // ancora nessun video: riquadro «Iscriviti al canale»

    var prima = null;
    try { prima = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
    if (prima && suo && prima.id !== suo) prima = null;   // la pagina vuole il suo video
    var segue = !iscrizione && !!(prima && prima.playing && prima.id);

    // sul computer parte aperto (autoplay), anche nel gioco; nel gioco il solo «Iscriviti» resta ridotto alla barra
    var chiuso = (iscrizione && pagina === 'personaggi') || matchMedia('(max-width:600px), (max-height:500px)').matches;
    var titolo = iscrizione ? 'YOUTUBE' : segue ? 'IN ONDA' : pagina === 'awards' ? 'AWARDS' : 'VIDEO';

    var box = document.createElement('aside');
    box.id = 'ey-video';
    box.className = 'ey-' + pagina + (chiuso ? ' ey-chiuso' : '') + (iscrizione ? ' ey-iscrizione' : '');
    box.setAttribute('aria-label', 'Video di E-JOY');
    box.innerHTML =
      '<div class="ey-barra">' +
        '<div class="ey-titolo"><i aria-hidden="true"></i><span></span></div>' +
        '<a class="ey-iscriviti" target="_blank" rel="noopener" draggable="false">ISCRIVITI</a>' +
        '<button type="button" class="ey-riduci" aria-controls="ey-corpo"><svg class="ey-meno" viewBox="0 0 8 7" aria-hidden="true"><path fill-rule="evenodd" d="M1 5h6v2H1z"/></svg><svg class="ey-ripristina" viewBox="0 0 8 7" aria-hidden="true"><path fill-rule="evenodd" d="M0 0h8v7H0zM1 2v4h6V2z"/></svg></button>' +
        '<button type="button" class="ey-chiudi" title="Chiudi" aria-label="Chiudi il video"><svg class="ey-x" viewBox="0 0 8 7" aria-hidden="true"><path fill-rule="evenodd" d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V6H5V5H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0z"/></svg></button>' +
      '</div>' +
      '<div class="ey-corpo" id="ey-corpo"></div>';
    var barra = box.querySelector('.ey-barra'), riduci = box.querySelector('.ey-riduci'), corpo = box.querySelector('.ey-corpo');
    box.querySelector('.ey-titolo span').textContent = titolo;
    box.querySelector('.ey-iscriviti').href = Y.iscriviti || Y.canale;
    if (iscrizione) {
      corpo.innerHTML = '<div class="ey-card"><img alt="E-JOY" width="1772" height="525"><p>E-JOY Marco Marzocca su YouTube</p>' +
        '<a class="ey-grande" target="_blank" rel="noopener">ISCRIVITI AL CANALE</a></div>';
      corpo.querySelector('img').src = base + '../assets/ejoy.png';
      corpo.querySelector('a').href = Y.iscriviti || Y.canale;
    } else {
      corpo.innerHTML = '<div class="ey-schermo"><div></div></div>';
    }
    // i tasti premuti sul riquadro non devono arrivare al gioco sotto
    box.addEventListener('keydown', function (e) { e.stopPropagation(); });

    document.body.appendChild(box);
    document.documentElement.classList.add('ey-con-video');

    // si sposta trascinando la barra blu, come una finestra; la posizione resta anche nelle altre pagine
    var POS = 'ejoy_video_posto_' + (pagina === 'personaggi' ? 'gioco' : 'sito');
    var presa = null, mosso = false;
    function metti(r, b) {   // distanza dal bordo destro e dal fondo, sempre dentro lo schermo
      var W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
      r = Math.round(Math.max(0, Math.min(r, W - box.offsetWidth)));
      b = Math.round(Math.max(0, Math.min(b, H - box.offsetHeight)));
      box.style.right = r + 'px'; box.style.bottom = b + 'px';
    }
    function riallinea() { if (box.style.right) metti(parseFloat(box.style.right), parseFloat(box.style.bottom)); }
    try { var posto = JSON.parse(localStorage.getItem(POS)); if (posto) metti(posto[0], posto[1]); } catch (e) {}
    barra.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('a, button')) return;   // i tasti restano tasti
      var q = box.getBoundingClientRect();
      presa = { x: e.clientX, y: e.clientY, id: e.pointerId,
        r: document.documentElement.clientWidth - q.right, b: document.documentElement.clientHeight - q.bottom };
      mosso = false;
      try { barra.setPointerCapture(e.pointerId); } catch (er) {}   // anche con uno strappo veloce il riquadro segue
    });
    barra.addEventListener('pointermove', function (e) {
      if (!presa || e.pointerId !== presa.id) return;
      var dx = e.clientX - presa.x, dy = e.clientY - presa.y;
      if (!mosso) {
        if (Math.abs(dx) + Math.abs(dy) < 5) return;
        mosso = true; box.classList.add('ey-trascina');
      }
      metti(presa.r - dx, presa.b - dy);
    });
    function lascia(e) {
      if (!presa || e.pointerId !== presa.id) return;
      presa = null; box.classList.remove('ey-trascina');
      if (mosso) try { localStorage.setItem(POS, JSON.stringify([parseFloat(box.style.right), parseFloat(box.style.bottom)])); } catch (er) {}
      setTimeout(function () { mosso = false; }, 0);
    }
    barra.addEventListener('pointerup', lascia);
    barra.addEventListener('pointercancel', lascia);
    // ridotta, un tocco sulla barra la riapre (se non la si stava spostando)
    barra.addEventListener('click', function (e) {
      if (!mosso && !e.target.closest('a, button') && box.classList.contains('ey-chiuso')) cambia();
    });
    addEventListener('resize', riallinea);

    var pl = null, creato = false, partito = false, timer = 0;

    function salva() {
      try {
        if (!pl || !pl.getPlayerState) return;
        var st = pl.getPlayerState();
        if (st === 1) partito = true;
        if (!partito) return;   // finché qui non è partito, resta quello salvato dalla pagina prima
        var id = (pl.getVideoData() || {}).video_id || suo || (prima && prima.id);
        var inLista = lista && pl.getPlaylist && pl.getPlaylist();
        sessionStorage.setItem(KEY, JSON.stringify({
          id: id, t: Math.floor(pl.getCurrentTime() || 0), playing: st === 1 || st === 3, audio: !pl.isMuted(),
          lista: inLista && inLista.indexOf(id) > -1 ? lista : '', i: inLista ? Math.max(0, pl.getPlaylistIndex()) : 0
        }));
      } catch (e) {}
    }

    function crea() {
      if (creato || iscrizione) return;
      creato = true;
      var conAudio = segue && prima.audio;
      var riprendiLista = !!(lista && prima && prima.playing && prima.lista === lista);
      var unico = riprendiLista ? '' : suo || (segue ? prima.id : '');   // un solo video (quello della pagina o quello lasciato a metà)
      var pv = { rel: 0, playsinline: 1, autoplay: riprendiLista ? 0 : 1, mute: conAudio ? 0 : 1, origin: location.origin };
      if (unico && prima && prima.id === unico && prima.playing) pv.start = prima.t;
      if (lista && !unico) { pv.listType = 'playlist'; pv.list = lista; }
      function muto() { try { pl.mute(); pl.playVideo(); } catch (e) {} }
      conYouTube(function () {
        if (!box.isConnected) return;
        var opz = { width: '100%', height: '100%', playerVars: pv, events: {
          onReady: function () {
            if (!conAudio) pl.mute();
            if (riprendiLista) pl.loadPlaylist({ listType: 'playlist', list: lista, index: prima.i || 0, startSeconds: prima.t });
            else pl.playVideo();
            // se il browser blocca l'avvio con l'audio, riparte senza
            if (conAudio) setTimeout(function () {
              try { var s = pl.getPlayerState(); if (s !== 1 && s !== 3) muto(); } catch (e) {}
            }, 1500);
          },
          onAutoplayBlocked: muto,
          onStateChange: function (e) {
            salva();
            // finito il video ripreso da un'altra pagina, si torna alla playlist
            if (e.data === 0 && lista && unico) { unico = ''; pl.loadPlaylist({ listType: 'playlist', list: lista }); }
            // nel gioco, finito il video il riquadro si richiude a striscia e libera le schede
            if (e.data === 0 && pagina === 'personaggi') riduciA(true);
          }
        } };
        if (unico) opz.videoId = unico;
        pl = new window.YT.Player(corpo.querySelector('.ey-schermo > div'), opz);
        timer = setInterval(function () { try { if (pl.getPlayerState() === 1) salva(); } catch (e) {} }, 2000);
      }, chiudi);   // YouTube non raggiungibile: niente riquadro vuoto
    }

    function stato() {
      var c = box.classList.contains('ey-chiuso');
      riduci.setAttribute('aria-expanded', String(!c));
      riduci.title = c ? 'Ripristina' : 'Riduci';
      riduci.setAttribute('aria-label', c ? 'Apri il riquadro del video' : 'Riduci il riquadro del video');
    }
    // riduce o riapre; se la finestra è stata spostata, la barra resta dov'è (come su Windows)
    function riduciA(giu) {
      var q = box.getBoundingClientRect(), spostata = !!box.style.bottom;
      box.classList.toggle('ey-chiuso', giu); stato();
      if (spostata) metti(document.documentElement.clientWidth - q.left - box.offsetWidth, document.documentElement.clientHeight - q.top - box.offsetHeight);
      if (!giu) crea();
    }
    function cambia() { riduciA(!box.classList.contains('ey-chiuso')); }
    function chiudi() {
      clearInterval(timer);
      removeEventListener('pagehide', salva);
      removeEventListener('pageshow', torna);
      removeEventListener('resize', riallinea);
      pl = null;
      box.remove();
      document.documentElement.classList.remove('ey-con-video');
    }
    // tornando indietro col browser la pagina è quella di prima: si rifà il riquadro dal punto salvato
    function torna(e) { if (e.persisted) { chiudi(); monta(); } }

    riduci.onclick = cambia;
    box.querySelector('.ey-chiudi').onclick = function () {
      try { if (!iscrizione) sessionStorage.removeItem(KEY); } catch (e) {}   // chiuso: la pagina dopo non lo riprende
      chiudi();
    };
    addEventListener('pagehide', salva);
    addEventListener('pageshow', torna);
    stato();
    if (!chiuso || segue) crea();
  }
})();
