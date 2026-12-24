/* E-JOY · il riquadro dei video di YouTube in basso a destra.
   Uso: <script src="video/video.js" data-video="league|awards|personaggi" defer></script> · che cosa mostrare sta in config.js.
   - Parte da solo senza audio (i browser bloccano l'audio finché non si tocca la pagina).
   - Sul telefono (e nel gioco E-JoyFuFu) parte ridotto a una striscia: il video parte quando la si apre.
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
    var gioco = pagina === 'personaggi';

    var prima = null;
    try { prima = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
    if (prima && suo && prima.id !== suo) prima = null;   // la pagina vuole il suo video
    var segue = !iscrizione && !!(prima && prima.playing && prima.id);

    var chiuso = gioco || matchMedia('(max-width:600px), (max-height:500px)').matches;
    var titolo = iscrizione ? 'YOUTUBE' : segue ? 'IN ONDA' : pagina === 'awards' ? 'AWARDS' : 'VIDEO';

    var box = document.createElement('aside');
    box.id = 'ey-video';
    box.className = 'ey-' + pagina + (chiuso ? ' ey-chiuso' : '') + (iscrizione ? ' ey-iscrizione' : '');
    box.setAttribute('aria-label', 'Video di E-JOY');
    box.innerHTML =
      '<div class="ey-barra">' +
        '<button type="button" class="ey-apri" aria-controls="ey-corpo"><i aria-hidden="true"></i><span></span></button>' +
        '<a class="ey-iscriviti" target="_blank" rel="noopener">ISCRIVITI</a>' +
        '<button type="button" class="ey-chiudi" title="Chiudi" aria-label="Chiudi il video">×</button>' +
      '</div>' +
      '<div class="ey-corpo" id="ey-corpo"></div>';
    var apri = box.querySelector('.ey-apri'), corpo = box.querySelector('.ey-corpo');
    apri.querySelector('span').textContent = titolo;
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
          }
        } };
        if (unico) opz.videoId = unico;
        pl = new window.YT.Player(corpo.querySelector('.ey-schermo > div'), opz);
        timer = setInterval(function () { try { if (pl.getPlayerState() === 1) salva(); } catch (e) {} }, 2000);
      }, chiudi);   // YouTube non raggiungibile: niente riquadro vuoto
    }

    function stato() {
      var c = box.classList.contains('ey-chiuso');
      apri.setAttribute('aria-expanded', String(!c));
      apri.title = c ? 'Apri il riquadro' : 'Riduci il riquadro';
    }
    function chiudi() {
      clearInterval(timer);
      removeEventListener('pagehide', salva);
      removeEventListener('pageshow', torna);
      pl = null;
      box.remove();
      document.documentElement.classList.remove('ey-con-video');
    }
    // tornando indietro col browser la pagina è quella di prima: si rifà il riquadro dal punto salvato
    function torna(e) { if (e.persisted) { chiudi(); monta(); } }

    apri.onclick = function () {
      box.classList.toggle('ey-chiuso'); stato();
      if (!box.classList.contains('ey-chiuso')) crea();
    };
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
