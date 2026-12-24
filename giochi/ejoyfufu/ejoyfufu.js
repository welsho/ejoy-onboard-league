/* E-JOYFUFU · il torneo uno contro uno a eliminazione di E-JOY (Marco Marzocca Twitch).
   Un solo programma per tutti i tornei: la pagina gioco.html?t=<id> carica tornei/<id>/dati.js e le immagini da tornei/<id>/img/.
   Per un torneo nuovo NON si tocca questo file: si aggiunge una cartella in tornei/ e una riga in tornei.js.
   <html data-modo="regia">  = versione per la live: menu della regia, chat di Twitch, voti degli ospiti.
   <html data-modo="pubblico"> = copia per il sito di E-JOY: niente regia e niente chat, si gioca a tocchi (chi gioca sceglie da sé chi passa).
   Le due copie da pubblicare le prepara strumenti/crea-copie.js: questo file resta uno solo. */
(() => {
'use strict';
const BASE = ((document.currentScript || {}).src || '').replace(/[^/]*$/, '');
const QS = new URLSearchParams(location.search);
const ID = (QS.get('t') || document.documentElement.dataset.torneo || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
const MODO = document.documentElement.dataset.modo === 'pubblico' ? 'pubblico' : 'regia', PUBBLICO = MODO === 'pubblico';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
if (window.obsstudio && !/[?&]regia=1/.test(location.search)) document.documentElement.classList.add('obs');   // in OBS il menu non compare (comandi da tastiera con «Interagisci»); &regia=1 lo lascia

/* ------------------------------------------------------------------ scala a schermo + sfondo (partono subito) */
const stage = $('#stage');
function fit() { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(-50%,-50%) scale(${s})`; }
addEventListener('resize', fit); fit();
(() => {                                             // quadretti sulla griglia, sempre nelle stesse posizioni
  let s = 20261222; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  let h = '';
  for (let k = 0; k < 40; k++) {
    const g = [12, 18, 24, 36][Math.floor(rnd() * 4)], tipo = ['pieno', 'vuoto', 'scuro', 'scuro'][Math.floor(rnd() * 4)];
    const x = Math.floor(rnd() * 32) * 60 + (60 - g) / 2, y = Math.floor(rnd() * 18) * 60 + (60 - g) / 2;
    h += `<i class="${tipo}" style="left:${x}px;top:${y}px;width:${g}px;height:${g}px;animation-delay:-${(rnd() * 6).toFixed(2)}s;animation-duration:${(4 + rnd() * 5).toFixed(1)}s"></i>`;
  }
  $('#quadri').innerHTML = h;
})();

/* ------------------------------------------------------------------ carica i dati del torneo, poi parte */
function errore(t) { $('#errore').innerHTML = t; $('#errore').classList.add('on'); }
if (!ID) { errore('NESSUN TORNEO SCELTO<small>Apri il gioco dall’elenco: <a href="index.html">index.html</a></small>'); return; }
const sc = document.createElement('script'); sc.src = BASE + 'tornei/' + ID + '/dati.js';
sc.onload = () => { const D = (window.EJOYFUFU || {})[ID]; if (!D) return errore('IL FILE DEI DATI NON CONTIENE IL TORNEO «' + esc(ID) + '»'); avvia(D); };
sc.onerror = () => errore('TORNEO «' + esc(ID.toUpperCase()) + '» NON TROVATO<small>Manca il file tornei/' + esc(ID) + '/dati.js</small>');
document.head.appendChild(sc);

function avvia(D) {
const G = D.concorrenti || [], CART = BASE + 'tornei/' + ID + '/img/';
const N = G.length, R = Math.round(Math.log2(N));                 // 16 concorrenti → 4 turni
if (N < 4 || 1 << R !== N) return errore('I CONCORRENTI DEVONO ESSERE 4, 8, 16, 32 O 64<small>Nel file dei dati ora sono ' + N + '</small>');
const TX = Object.assign({                                         // testi a schermo: ogni torneo può cambiarli con «testi: { ... }»
  sceglie: 'IL CONDOMINIO SCEGLIE', passa: 'PASSA!', campione: 'CAMPIONE!', ospiti: 'IN LIVE',
  decide: 'DECIDE MARCO', pari: 'CONDOMINIO SPACCATO', nessuno: 'NESSUN VOTO'
}, D.testi || {});
const KEY = 'ejoyfufu_' + (PUBBLICO ? 'pub_' : '') + ID + '_v1';   // la copia pubblica tiene la sua partita a parte da quella della regia
const DUR = Math.max(5, +QS.get('durata') || +D.durata || 30) * 1000;      // ?durata=8 per le prove
const DURS = Math.max(5, +QS.get('durata') || +D.durataSemifinale || +D.durata || 30) * 1000;   // il turno con 2 sfide
const DURF = Math.max(5, +QS.get('durata') || +D.durataFinale || +D.durata || 30) * 1000;
const AUTOVOTO = !PUBBLICO && D.autoVoto !== false && QS.get('autovoto') !== 'no';   // il voto si apre da solo quando compare una sfida nuova
const RITARDO_VOTO = 1200, GRAZIA_VOTO = 1000;   // attesa dopo l'ingresso delle schede (finisce a 0,65 s) · dopo l'apertura da sola → e SPAZIO non contano per un attimo
const AUTO = QS.has('auto') ? +QS.get('auto') * 1000 : PUBBLICO ? 1800 : (D.autoAvanti == null ? 4 : +D.autoAvanti) * 1000;   // dopo la scelta, la sfida successiva parte da sola (0 = mai)
const CODA = (D.coda == null ? 6 : Math.max(0, +D.coda)) * 1000;     // lo stream arriva in ritardo: dopo lo zero i voti contano ancora per qualche secondo
const DECIDE = D.decide === 'chat' ? 'chat' : 'regia';             // chi passa: sempre il clic della regia, oppure la chat (la regia decide solo i pareggi e può sempre correggere)
const OSPITI = (Array.isArray(D.ospiti) ? D.ospiti : []).map(x => String(x || '').trim()).filter(Boolean).slice(0, 6);
const IGNORA = new Set((D.ignora || ['nightbot', 'streamelements', 'moobot', 'fossabot', 'streamlabs', 'wizebot', 'sery_bot', 'soundalerts', 'pokemoncommunitygame']).map(x => String(x).toLowerCase()));
const TURNI = { 64: 'TRENTADUESIMI', 32: 'SEDICESIMI', 16: 'OTTAVI', 8: 'QUARTI', 4: 'SEMIFINALI', 2: 'FINALE' };
const inGara = r => N >> r, sfide = r => N >> (r + 1);
const turno = r => TURNI[inGara(r)] || ('TURNO ' + (r + 1));
const durata = r => r === R - 1 ? DURF : sfide(r) === 2 ? DURS : DUR;
const corto = p => p.corto || p.nome;

/* ------------------------------------------------------------------ stato */
let S;
const nuovo = () => ({ fase: 'intro', ord: null, vinc: [], r: 0, m: 0, voti: {} });
const vuoto = r => ({ u: {}, m: [0, 0], osp: {}, stato: 'attesa', resta: durata(r), fine: 0 });
function leggi() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.fase && s.voti && (!s.ord || (s.ord.length === N && Array.isArray(s.vinc) && s.vinc.length === R))) return s;
  } catch (e) {}
  return null;
}
function salva() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
let tSalva = 0;
function salvaPigro() { if (!tSalva) tSalva = setTimeout(() => { tSalva = 0; salva(); }, 800); }
const chiave = (r, m) => r + '-' + m;
function V(r, m) { r = r == null ? S.r : r; const k = chiave(r, m == null ? S.m : m); return S.voti[k] || (S.voti[k] = vuoto(r)); }
const coppia = (r, m) => r === 0 ? [S.ord[2 * m], S.ord[2 * m + 1]] : [S.vinc[r - 1][2 * m], S.vinc[r - 1][2 * m + 1]];   // indici in G
const vincitore = (r, m) => S.vinc[r] ? S.vinc[r][m] : null;
function latoVinto() { const w = vincitore(S.r, S.m); if (w == null) return 0; return coppia(S.r, S.m)[0] === w ? 1 : 2; }
const haProgressi = () => !!S.ord;

function mescola(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sorteggio() {                              // regia: casuale, ma le teste di serie (i primi dell'elenco) non si incontrano subito
  if (PUBBLICO) return mescola([...Array(N).keys()]);      // sito: completamente casuale
  const T = lim(+D.teste || 0, 0, N / 2), gr = T <= N / 4 ? 4 : 2, nG = N / gr;
  const ord = new Array(N).fill(null), gruppi = mescola([...Array(nG).keys()]);
  mescola([...Array(T).keys()]).forEach((g, k) => { ord[gruppi[k] * gr + Math.floor(Math.random() * gr)] = g; });
  const altri = mescola([...Array(N - T).keys()].map(i => i + T));
  for (let i = 0; i < N; i++) if (ord[i] == null) ord[i] = altri.pop();
  return ord;
}

/* ------------------------------------------------------------------ statistiche del pubblico (solo copia pubblica)
   Scrittura: contatori Abacus (w-<id> vinta, l-<id> persa, c-<id> campione, partite). Lettura: un JSON aggregato sul ramo «statistiche»
   del sito, più quello che questo browser ha spedito dopo l'ultimo aggiornamento. In locale o con ?stat=prova si usa il namespace «-collaudo». */
const COLLAUDO = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || QS.get('stat') === 'prova';
const NS = 'ejoyfufu-pub-' + ID + (COLLAUDO ? '-collaudo' : '');
const K_CODA = KEY + '_coda', K_INVIATI = KEY + '_inviati';
const memoria = {};                                          // di riserva, se il browser non lascia salvare
function lista(k) { try { const a = JSON.parse(localStorage.getItem(k)); if (Array.isArray(a)) return a; } catch (e) {} return memoria[k] || []; }
function scrivi(k, a) { memoria[k] = a; try { localStorage.setItem(k, JSON.stringify(a)); } catch (e) {} }
let aggregato = null, tCoda = 0, fermo = 0;
function parti(ms) { if (!tCoda && lista(K_CODA).length) tCoda = setTimeout(spedisciUno, Math.max(ms, fermo - Date.now())); }
function spedisciUno() {                             // una richiesta ogni 400 ms (il servizio ne accetta 30 ogni 10 secondi), 3 tentativi, errori silenziosi
  tCoda = 0;
  const coda = lista(K_CODA), x = coda.shift(); if (!x) return;
  scrivi(K_CODA, coda);                              // si toglie prima di spedire: meglio un voto perso che contato due volte
  const riprova = () => {                            // dopo un errore (di solito troppe richieste) si ferma tutta la coda, poi si riparte da questa
    x.p = (x.p || 0) + 1; if (x.p < 3) scrivi(K_CODA, [x].concat(lista(K_CODA)));
    clearTimeout(tCoda); tCoda = 0; fermo = Date.now() + (x.p === 1 ? 5000 : 11000); parti(400);
  };
  try {
    fetch('https://abacus.jasoncameron.dev/hit/' + x.n + '/' + x.k, { keepalive: true })
      .then(r => { if (!r.ok) throw 0; scrivi(K_INVIATI, lista(K_INVIATI).concat({ t: Date.now(), n: x.n, k: x.k }).slice(-600)); parti(400); })
      .catch(riprova);
  } catch (e) { riprova(); }
}
function accoda(chiavi) { scrivi(K_CODA, lista(K_CODA).concat(chiavi.map(k => ({ n: NS, k }))).slice(-600)); parti(0); }
const nuovoId = () => Math.random().toString(36).slice(2, 10);
function registraSfida(r, m) {                       // una scelta diventata definitiva: si spedisce una volta sola per partita
  if (!PUBBLICO || !S.ord) return;
  const w = vincitore(r, m), k = chiave(r, m); if (w == null) return;
  S.pid = S.pid || nuovoId(); S.spedite = S.spedite || {};
  if (S.spedite[k]) return;
  const perde = coppia(r, m).find(g => g !== w);
  S.spedite[k] = 1; salva(); accoda(['w-' + G[w].id, 'l-' + G[perde].id]);
}
function registraFine() {
  const camp = PUBBLICO && S.ord ? vincitore(R - 1, 0) : null; if (camp == null) return;
  for (let r = 0; r < R; r++) for (let m = 0; m < sfide(r); m++) registraSfida(r, m);
  if (S.spedite.fine) return;
  S.spedite.fine = 1; salva(); accoda(['c-' + G[camp].id, 'partite']);
}
function conti() {                                   // aggregato + eventi di questo browser non ancora compresi (spediti dopo «aggiornato» o ancora in coda)
  const da = aggregato ? Date.parse(aggregato.aggiornato) || 0 : 0, p = {};
  const di = id => p[id] || (p[id] = { w: 0, l: 0, c: 0 });
  let partite = aggregato ? +aggregato.partite || 0 : 0;
  if (aggregato && aggregato.p) for (const id in aggregato.p) { const a = aggregato.p[id] || {}, b = di(id); b.w = +a.w || 0; b.l = +a.l || 0; b.c = +a.c || 0; }
  lista(K_INVIATI).filter(x => x.t > da).concat(lista(K_CODA)).forEach(x => {
    if (x.n !== NS) return;
    if (x.k === 'partite') { partite++; return; }
    const m = /^([wlc])-(.+)$/.exec(x.k); if (m) di(m[2])[m[1]]++;
  });
  return { partite, di };
}
function caricaStatistiche() {
  if (!PUBBLICO) return;
  parti(400);                                        // quello rimasto in coda da prima
  fetch('https://raw.githubusercontent.com/welsho/ejoy-onboard-league/statistiche/' + ID + '.json', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(d => { if (d && d.p) { aggregato = d; if ($('#perc') && $('#perc').open) riempiPercentuali(); if (S.fase === 'sfida') aggiorna(); } })
    .catch(() => {});
}

S = leggi() || nuovo();
if (PUBBLICO && S.ord && vincitore(R - 1, 0) != null) {   // sito: ricaricando a partita finita si riparte da capo, con un sorteggio nuovo
  if (S.pid) registraFine();
  S = nuovo(); salva();
}
(() => {                                           // dopo un ricarico: i voti scaduti si chiudono, quello in corso riprende
  const ora = Date.now(), cur = chiave(S.r, S.m);
  for (const k in S.voti) {
    const v = S.voti[k];
    if (!Array.isArray(v.m) || v.m.length !== 2) v.m = [0, 0];
    if (!v.u) v.u = {}; if (!v.osp) v.osp = {};
    if (v.stato !== 'aperto') continue;
    if (v.fine + CODA <= ora) { v.stato = 'chiuso'; v.resta = 0; }
    else if (S.fase !== 'sfida' || k !== cur) { v.resta = v.fine - ora; v.stato = 'pausa'; }
  }
  const inCorso = S.fase === 'sfida' && S.voti[cur] && S.voti[cur].stato === 'aperto';
  if (S.fase !== 'intro' && !inCorso && !QS.has('riprendi')) { S.torna = S.fase; S.fase = 'intro'; }
})();

/* ------------------------------------------------------------------ suoni a 8 bit (generati qui, nessun file audio) */
let muto = D.suoni === false, ac = null;
try { const m = localStorage.getItem(KEY + '_muto'); if (m != null) muto = m === '1'; } catch (e) {}
function nota(f, quando, dur, vol, f2) {
  if (muto) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + (quando || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol || .05, t); g.gain.setValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  } catch (e) {}
}
const suono = {
  tic: () => nota(980, 0, .06, .04),
  apre: () => { nota(523, 0, .08); nota(784, .08, .14); },
  sirena: () => { nota(196, 0, .5, .05, 98); },
  chat: () => { nota(659, 0, .09); nota(880, .09, .09); nota(1319, .18, .2); },
  ospite: () => nota(520, 0, .12, .05, 880),
  passa: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .08, i === 3 ? .3 : .08)),
  campione: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, i * .12, i === 6 ? .7 : .11)),
  annulla: () => nota(330, 0, .14, .04, 165)
};
function suoni(on) { muto = on == null ? !muto : !on; try { localStorage.setItem(KEY + '_muto', muto ? '1' : '0'); } catch (e) {} if (!muto) suono.apre(); avviso(muto ? 'SUONI SPENTI' : 'SUONI ACCESI'); regia(); }

/* ------------------------------------------------------------------ immagini dei concorrenti */
// Copertine, artwork e personaggi hanno formati diversi: l'immagine non viene mai deformata né ritoccata.
// «fit» nel file dei dati: "intera" (tutta visibile sulla scacchiera della squadra, è la scelta di partenza) oppure "copri" (riempie il riquadro e taglia i bordi).
// Senza immagine nella cartella compare un tassello con le iniziali.
function figura(p, cls) {
  const box = document.createElement('div'); box.className = 'fig ' + (cls || '');
  if (!p) return box;
  const fit = p.fit || D.fit || 'intera', prove = p.img ? [p.img] : [p.id + '.webp', p.id + '.png', p.id + '.jpg'];
  const img = new Image(); img.alt = p.nome; img.draggable = false; img.className = 'im ' + fit;
  if (p.pixel) img.classList.add('pixel');
  if (p.fuoco) img.style.objectPosition = p.fuoco;            // es. "50% 20%" per tenere il volto nel riquadro
  let k = 0;
  img.onerror = () => {
    if (++k < prove.length) { img.src = CART + prove[k]; return; }
    img.remove(); box.classList.add('manca'); const cr = box.querySelector('.cred'); if (cr) cr.remove();
    const t = document.createElement('b'); t.textContent = corto(p).replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join(''); box.appendChild(t);
  };
  img.src = CART + prove[0];
  box.appendChild(img);
  if (p.fonte) {                                              // credito dell'immagine: piccolo, sull'immagine. Cliccabile solo nella versione pubblica (in regia il clic sulla scheda decide chi passa)
    const url = /^https?:\/\//i.test(p.fonteUrl || '') ? p.fonteUrl : '';
    const c = document.createElement(PUBBLICO && url ? 'a' : 'span'); c.className = 'cred'; c.textContent = p.fonte;
    if (c.tagName === 'A') { c.href = url; c.target = '_blank'; c.rel = 'noopener noreferrer'; c.addEventListener('click', e => e.stopPropagation()); }
    box.appendChild(c);
  }
  return box;
}
// sito: sul nome (scheda e podio) i link alla wiki del personaggio, campo «wiki: [{t, u}]» (t = pezzo esatto del nome). Il link non sceglie la scheda.
function nomeConLink(el, p) {
  el.textContent = '';
  let resto = p.nome;
  for (const w of (PUBBLICO && Array.isArray(p.wiki) ? p.wiki : [])) {
    const i = resto.indexOf(w.t); if (i < 0 || !/^https?:\/\//i.test(w.u || '')) continue;
    el.append(resto.slice(0, i));
    const a = document.createElement('a'); a.className = 'wiki'; a.href = w.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = w.t; a.title = 'Apri la wiki (nuova scheda)';
    ['click', 'pointerdown', 'touchstart'].forEach(t => a.addEventListener(t, e => { e.stopPropagation(); if (t === 'click') setTimeout(() => a.blur(), 0); }, { passive: true }));
    a.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });
    el.append(a); resto = resto.slice(i + w.t.length);
  }
  el.append(resto);
}
function adatta(el, max, min) {                     // rimpicciolisce il carattere finché il testo entra nel suo riquadro
  let f = max; el.style.fontSize = f + 'px';
  while (f > min && el.scrollWidth > el.clientWidth + 1) { f -= 1; el.style.fontSize = f + 'px'; }
}

/* ------------------------------------------------------------------ conti */
function esito(v) {                                 // C = voti per sinistra e destra · n = chi ha scelto la chat (1, 2 oppure nessuno)
  const C = v.m.slice(); for (const k in v.u) C[v.u[k] - 1]++;
  const tot = C[0] + C[1];
  return { C, tot, n: !tot || C[0] === C[1] ? null : C[0] > C[1] ? 1 : 2, pari: tot > 0 && C[0] === C[1] };
}

/* ------------------------------------------------------------------ schermate */
const FASI = ['intro', 'cartello', 'sfida', 'campione'];
let tFase = 0;
function mostra(id) { FASI.forEach(n => $('#' + n).classList.toggle('on', n === id)); }
function sospendi() { if (!S.ord) return; const v = V(); if (v.stato === 'aperto') { v.resta = Math.max(0, v.fine - Date.now()); v.stato = 'pausa'; } }
function render() {
  stage.dataset.fase = S.fase;
  ({ intro: renderIntro, cartello: renderCartello, sfida: renderSfida, campione: renderCampione })[S.fase]();
  mostra(S.fase); regia();
  if ($('#tabellone').classList.contains('on')) renderTab();
}
function vai(fase, r, m) {
  fermaAuto(); fermaVoto();
  if (S.fase === 'sfida' && (fase !== 'sfida' || r !== S.r || m !== S.m)) sospendi();
  if (r != null) { S.r = r; S.m = m || 0; }
  S.fase = fase; if (fase !== 'intro') delete S.torna; tFase = Date.now();
  tabellone(false);
  salva(); render(); programmaVoto();
}

/* ------------------------------------------------------------------ apertura */
document.title = 'E-JoyFuFu · ' + (D.titolo || ID);
document.querySelectorAll('[data-t=titolo]').forEach(e => { e.textContent = D.titolo || ''; });
document.querySelectorAll('[data-t=titolo2]').forEach(e => { e.textContent = D.titolo2 || ''; });
$('#isub').textContent = D.sottotitolo || '';
(() => {
  const box = $('#icopertina'), chi = (D.copertina || []).map(id => G.find(g => g.id === id)).filter(Boolean).slice(0, 3);
  chi.forEach((p, k) => { const d = document.createElement('div'); d.className = 'cop c' + k; d.appendChild(figura(p)); const t = document.createElement('div'); t.className = 'targa'; t.textContent = corto(p); d.appendChild(t); box.appendChild(d); });
})();
function renderIntro() {
  adatta($('#ititolo'), 48, 24);
  const base = durata(0), sec = ms => Math.round(ms / 1000);
  $('#inota').textContent = PUBBLICO ? `${N} ${D.plurale || 'IN GARA'} · ${N / 2} SFIDE UNO CONTRO UNO · ALLA FINE VINCE CHI DICI TU` : `${sec(base)} SECONDI A SFIDA${R > 2 && DURS !== base ? ' · ' + sec(DURS) + ' IN SEMIFINALE' : ''}${DURF !== base ? ' · ' + sec(DURF) + ' IN FINALE' : ''} · UN VOTO A TESTA, VALE L’ULTIMO`;
  const rip = !!S.torna || haProgressi();
  let n = `${N} ${D.plurale || 'IN GARA'}`;
  if (haProgressi()) n = vincitore(R - 1, 0) != null ? 'PARTITA FINITA' : `${turno(S.r)} · SFIDA ${S.m + 1} DI ${sfide(S.r)}`;
  $('#inum').textContent = n;
  $('#briprendi').classList.toggle('nasc', !rip);
  const bi = $('#binizia'); bi.classList.toggle('scuro', rip); bi.textContent = rip ? 'NUOVA PARTITA' : 'INIZIA ▶'; bi.dataset.sicuro = '';
}

/* ------------------------------------------------------------------ cartello di turno */
function renderCartello() {
  const r = S.r, n = inGara(r), fin = n === 2 && R > 1;
  $('#cartello').classList.toggle('fin', fin);
  const t = $('#ctit'); t.textContent = fin ? 'LA FINALE' : turno(r); adatta(t, fin ? 120 : 150, 60);
  $('#csub').textContent = n === 2 ? (D.finalisti || 'NE RESTA UNO SOLO') : `${n} ${D.plurale || 'IN GARA'} · ${n / 2} SFIDE`;
  const box = $('#cfacce'); box.innerHTML = ''; box.dataset.n = fin ? 'fin' : n;
  if (fin) {                                         // presentazione dei finalisti: immagine, nome e tutti gli avversari battuti
    coppia(r, 0).forEach((gi, k) => {
      const p = G[gi], d = document.createElement('div'); d.className = 'finalista l' + (k + 1);
      const t = document.createElement('div'); t.className = 'targa'; t.innerHTML = `<span>${esc(p.nome)}</span>`;
      d.appendChild(figura(p)); d.appendChild(t); box.appendChild(d);
    });
    const vs = document.createElement('div'); vs.className = 'fvs'; vs.textContent = 'VS'; box.insertBefore(vs, box.children[1]);
    return;
  }
  for (let m = 0; m < n / 2; m++) {                  // una coppia per sfida: chi affronta chi, col nome (fino a 32 in gara)
    const duo = document.createElement('div'); duo.className = 'duo';
    duo.style.animationDelay = m * (n > 16 ? .04 : .1) + 's';
    const facce = coppia(r, m).map((gi, k) => {
      const p = G[gi], d = document.createElement('div'); d.className = 'faccia' + (k ? ' b' : '');
      d.appendChild(figura(p, 'copri'));
      const s = document.createElement('span'); s.textContent = corto(p); d.appendChild(s);
      return d;
    });
    const nomi = document.createElement('div'); nomi.className = 'nomi';
    nomi.innerHTML = coppia(r, m).map((gi, k) => `<span class="${k ? 'nb' : 'na'}">${esc(corto(G[gi]))}</span>`).join('<i>VS</i>');
    duo.append(facce[0], nomi, facce[1]); box.appendChild(duo);
  }
}

/* ------------------------------------------------------------------ la sfida */
$('#sospiti').innerHTML = OSPITI.length ? `<div class="ch">${esc(TX.ospiti)}</div>` + OSPITI.map((nome, j) => `<div class="cr"><div class="cv" data-j="${j}" data-l="0"><i>◀</i><span>${esc(nome)}</span><i>▶</i></div></div>`).join('') : '';
$('#gospiti').innerHTML = OSPITI.map((nome, j) => `<div class="gc"><button data-j="${j}" data-n="1" title="${esc(nome)} vota a sinistra">◀</button><span>${esc(nome)}</span><button data-j="${j}" data-n="2" title="${esc(nome)} vota a destra">▶</button></div>`).join('');
if (!OSPITI.length) { $('#gospiti').classList.add('nasc'); $('#sospiti').classList.add('nasc'); }
function carta(el, p, lato) {                       // immagine, nome, una riga di dati (anno · piattaforma) e una battuta: nient'altro
  el.innerHTML = `<div class="foto"></div><div class="cmd">!${lato}</div>
    <div class="bollo bchat"><small>${esc(TX.sceglie)}</small><b></b></div>
    <div class="bollo bpassa">${esc(S.r === R - 1 ? TX.campione : TX.passa)}</div>
    <div class="nome"><span></span></div>
    <div class="info">${esc(p.riga || '')}</div>
    <div class="battuta">${esc(p.battuta || '')}</div>
    <div class="voto"><div class="pc">–</div><div class="br"><i></i></div><div class="nv"></div></div>
    <div class="scegli"><span>SCEGLI</span></div>
    <div class="quota nasc"></div>`;
  el.querySelector('.foto').appendChild(figura(p));
  const nm = el.querySelector('.nome span'); nomeConLink(nm, p); let f = 32; nm.style.fontSize = f + 'px';
  while (f > 16 && nm.scrollHeight > 100) { f -= 4; nm.style.fontSize = f + 'px'; }      // il nome sta su due righe: se è più lungo si stringe
  adatta(el.querySelector('.info'), 24, 14); adatta(el.querySelector('.battuta'), 24, 14);
}
function maggioranza() {                             // suggerimento per la regia: un voto per ogni ospite più un voto per il condominio
  const v = V(), e = esito(v), c = [0, 0];
  for (const j in v.osp) if (OSPITI[j]) c[v.osp[j] - 1]++;
  if (v.stato === 'chiuso' && e.n) c[e.n - 1]++;
  return { c, n: c[0] === c[1] ? 0 : c[0] > c[1] ? 1 : 2 };
}
/* le facce di Marco: al clic della regia sorride su chi passa, contrariato su chi esce.
   Sono in assets/marco/ (emote dei suoi personaggi, dal Drive del canale). Nel file dei dati:  facce: false  le spegne,
   facce: { passa: ["a.png"], esce: ["b.png"] }  ne sceglie altre dalla stessa cartella. Con più facce si alternano di sfida in sfida. */
const FACCE = (() => {
  if (D.facce === false) return null;
  const f = D.facce || {}, lista = (x, d) => (Array.isArray(x) && x.length ? x : d).map(n => BASE + 'assets/marco/' + String(n).replace(/[^\w.-]/g, ''));
  return { passa: lista(f.passa, ['passa-1.png', 'passa-2.png']), esce: lista(f.esce, ['esce-1.png', 'esce-2.png']) };
})();
const MARCO = !FACCE ? [] : [1, 2].map(l => {          // fuori dalle schede: così chi esce va in grigio ma la faccia resta a colori
  const d = document.createElement('div'), i = new Image(); d.className = 'marco'; d.dataset.l = l; d.dataset.tipo = '';
  i.alt = ''; i.draggable = false; i.onerror = () => { i.style.visibility = 'hidden'; }; i.onload = () => { i.style.visibility = ''; };
  d.appendChild(i); $('#sfida').insertBefore(d, $('#annuncio')); return d;
});
if (FACCE) [...FACCE.passa, ...FACCE.esce].forEach(u => { new Image().src = u; });      // già caricate al primo clic
function facce(lv) {
  MARCO.forEach((d, i) => {
    const tipo = !lv ? '' : lv === i + 1 ? 'passa' : 'esce', k = tipo ? tipo + ':' + chiave(S.r, S.m) : '';
    if (d._k === k) return; d._k = k;
    d.dataset.tipo = ''; if (!tipo) return;
    const l = FACCE[tipo]; d.firstChild.src = l[(S.r + S.m + (tipo === 'esce' ? S.m >> 1 : 0)) % l.length];
    void d.offsetWidth; d.dataset.tipo = tipo;                                          // l'animazione riparte a ogni scelta
  });
}
let visti = '';
function renderSfida() {
  const [a, b] = coppia(S.r, S.m), v = V();
  carta($('#c1'), G[a], 1); carta($('#c2'), G[b], 2);
  $('#sturno').textContent = turno(S.r); $('#sturno').style.fontSize = turno(S.r).length > 8 ? '24px' : '';
  $('#squale').textContent = S.r === R - 1 ? 'L’ULTIMA SFIDA' : `SFIDA ${S.m + 1} DI ${sfide(S.r)}`;
  if (v.stato === 'aperto' && Date.now() >= v.fine + CODA) { v.stato = 'chiuso'; v.resta = 0; salva(); }
  const k = chiave(S.r, S.m); $('#sfida').classList.toggle('entra', visti !== k); visti = k;      // le animazioni ripartono solo quando cambia la sfida
  aggiorna();
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => render());
let tAgg = 0;
function chiedi() { if (!tAgg) tAgg = setTimeout(() => { tAgg = 0; aggiorna(); }, 80); }
function aggiorna() {
  if (S.fase !== 'sfida') return;
  const v = V(), e = esito(v), sf = $('#sfida'), lv = latoVinto(), chiuso = v.stato === 'chiuso';
  sf.dataset.stato = v.stato; sf.dataset.vinto = lv; sf.dataset.chat = chiuso && e.n ? e.n : 0; facce(lv);
  [1, 2].forEach(l => {
    const c = $('#c' + l), n = e.C[l - 1], pc = e.tot ? Math.round(n / e.tot * 100) : 0;
    c.querySelector('.pc').textContent = !e.tot ? '–' : chiuso ? pc + '%' : '?';        // a voto aperto niente numeri: la barra si muove, il conto arriva alla chiusura
    c.querySelector('.br i').style.width = (e.tot ? n / e.tot * 100 : 0).toFixed(1) + '%';
    c.querySelector('.nv').textContent = e.tot && chiuso ? `${n} ${n === 1 ? 'VOTO' : 'VOTI'}` : '';
    c.querySelector('.bchat b').textContent = pc + '%';
    c.classList.toggle('avanti', e.tot > 0 && e.n === l);
  });
  $('#stot').textContent = e.tot; $('#stot').style.fontSize = e.tot > 999 ? '40px' : ''; $('#stotl').textContent = e.tot === 1 ? 'VOTO' : 'VOTI';
  const ultimi = v.stato === 'aperto' && Date.now() >= v.fine;
  $('#sstato').textContent = lv ? 'DECISO!' : ultimi ? 'ULTIMI VOTI' : { attesa: 'TRA POCO', aperto: 'VOTA ORA', pausa: 'IN PAUSA', chiuso: 'VOTO CHIUSO' }[v.stato];
  document.querySelectorAll('#sospiti .cv').forEach(c => { c.dataset.l = v.osp[c.dataset.j] || 0; });
  $('#sdot').className = 'dot ' + (chat.stato === 'on' ? 'on' : chat.stato === 'att' ? 'att' : '');
  if (PUBBLICO) { const fatte = S.vinc.reduce((a, x) => a + x.filter(y => y != null).length, 0); $('#pnum').textContent = `SFIDA ${S.m + 1} SU ${sfide(S.r)} · ${turno(S.r)}`; $('#pbar').style.width = (fatte / (N - 1) * 100).toFixed(1) + '%';
    const st = lv ? conti() : null;                  // a scelta fatta: come ha scelto il pubblico (da 3 sfide in su)
    coppia(S.r, S.m).forEach((gi, k) => {
      const q = $('#c' + (k + 1) + ' .quota'), x = st && st.di(G[gi].id), ok = x && x.w + x.l >= 3;
      q.classList.toggle('nasc', !ok);
      if (ok) q.innerHTML = `<b>VINCE IL ${Math.round(x.w / (x.w + x.l) * 100)}%</b><small>DELLE SUE SFIDE</small>`;
    });
  }
  tempo(); regia();
}
let ultimoTic = -1;
function tempo() {
  if (S.fase !== 'sfida') return;
  const v = V(); const r = v.stato === 'aperto' ? v.fine - Date.now() : v.stato === 'chiuso' ? 0 : v.resta;
  if (v.stato === 'aperto' && r <= -CODA) { chiudi(); return; }
  if (v.stato === 'aperto' && r <= 0 && $('#sstato').textContent !== 'ULTIMI VOTI') aggiorna();
  const s = Math.max(0, Math.ceil(r / 1000));
  $('#ssec').textContent = s;
  $('#sbar').style.width = lim(r / durata(S.r) * 100, 0, 100) + '%';
  const poco = v.stato === 'aperto' && s <= 5;
  $('#stempo').classList.toggle('poco', poco);
  if (poco && s !== ultimoTic) { ultimoTic = s; suono.tic(); }
  if (!poco) ultimoTic = -1;
}
setInterval(tempo, 200);

function apri() {
  if (S.fase !== 'sfida') return; const v = V(); if (v.stato === 'aperto') return;
  if (latoVinto()) { avviso('GIÀ DECISO: ← PER ANNULLARE'); return; }
  fermaVoto();
  if (v.resta <= 0) v.resta = 15000;                // riaprendo un voto scaduto: altri 15 secondi
  v.fine = Date.now() + v.resta; v.stato = 'aperto'; suono.apre(); salva(); aggiorna();
}
function pausa() { if (S.fase !== 'sfida' || V().stato !== 'aperto') return; sospendi(); salva(); aggiorna(); }
let tChat = 0;
function chiudi(zitto) {
  if (S.fase !== 'sfida') return; const v = V(); if (v.stato === 'chiuso') return;
  if (v.stato === 'aperto') v.resta = Math.max(0, v.fine - Date.now());
  v.stato = 'chiuso'; salva(); aggiorna();
  if (zitto) return;
  const e = esito(v), [a, b] = coppia(S.r, S.m), k = chiave(S.r, S.m);
  suono.sirena();
  if (e.n) {
    setTimeout(suono.chat, 450);
    annuncio(`<small>${esc(TX.sceglie)}</small><b>${esc(G[e.n === 1 ? a : b].nome)}</b><i>${Math.round(e.C[e.n - 1] / e.tot * 100)}%</i>`, 'chat');
    if (DECIDE === 'chat') { clearTimeout(tChat); tChat = setTimeout(() => { if (S.fase === 'sfida' && chiave(S.r, S.m) === k && V().stato === 'chiuso' && !latoVinto()) passa(e.n); }, 3300); }   // decide la chat: passa da solo dopo l'annuncio
  }
  else annuncio(`<small>${esc(e.pari ? TX.pari : TX.nessuno)}</small><b>${esc(TX.decide)}</b>`, 'chat');
}
function spazio() { if (S.fase !== 'sfida') return; if (V().stato !== 'aperto') apri(); else if (!appenaAperto()) pausa(); }
let tVoto = 0, tAutoAperto = 0;                      // avvio automatico del voto
const appenaAperto = () => Date.now() - tAutoAperto < GRAZIA_VOTO;   // chi preme per abitudine subito dopo lo scatto non mette in pausa e non chiude
function fermaVoto() { if (!tVoto) return; clearTimeout(tVoto); tVoto = 0; regia(); }
function programmaVoto() {                           // solo per una sfida mai aperta e senza vincitore
  fermaVoto(); if (!AUTOVOTO || S.fase !== 'sfida') return;
  const v = V(); if (v.stato !== 'attesa' || v.noAuto || latoVinto()) return;
  const k = chiave(S.r, S.m);
  tVoto = setTimeout(() => {
    tVoto = 0;
    if (S.fase === 'sfida' && chiave(S.r, S.m) === k && V().stato === 'attesa' && !latoVinto() && !$('#aiuto').classList.contains('on') && !$('#tabellone').classList.contains('on')) { apri(); tAutoAperto = Date.now(); }
    else regia();
  }, RITARDO_VOTO);
  regia();
}
function piuTempo(ms) {
  if (S.fase !== 'sfida') return; const v = V();
  if (v.stato === 'aperto') v.fine = Math.max(Date.now() + 1000, v.fine + ms);
  else if (v.stato !== 'chiuso') v.resta = Math.max(1000, v.resta + ms);
  else return;
  salva(); aggiorna();
}
function vota(nick, n, id) {                         // un voto per utente e per sfida: vale l'ultimo scritto
  if (S.fase !== 'sfida' || (n !== 1 && n !== 2)) return;
  const v = V(); if (v.stato !== 'aperto') return;
  if (Date.now() >= v.fine + CODA) { chiudi(); return; }
  const chi = id || nick; if (v.u[chi] === n) return;
  v.u[chi] = n; chiedi(); salvaPigro();
}
function manuale(n, d) { if (S.fase !== 'sfida') return; const v = V(); v.m[n - 1] = Math.max(0, v.m[n - 1] + d); aggiorna(); salvaPigro(); }
function votoOspite(j, n) {                          // il voto di chi è in live: si vede a schermo, non entra nel conto della chat
  if (S.fase !== 'sfida' || !OSPITI[j]) return;
  const v = V(), [a, b] = coppia(S.r, S.m);
  if (v.osp[j] === n) { delete v.osp[j]; suono.annulla(); }
  else {
    v.osp[j] = n; suono.ospite();
    const c = document.querySelector(`#sospiti .cv[data-j="${j}"]`); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    annuncio(`<small>${esc(OSPITI[j])} VOTA</small><b>${esc(G[n === 1 ? a : b].nome)}</b>`, 'ospite l' + n);
  }
  salva(); aggiorna();
}
function passa(lato) {                               // chi passa il turno: un clic sulla scheda (un altro clic sullo stesso annulla)
  if (S.fase !== 'sfida' || $('#tabellone').classList.contains('on')) return;
  const r = S.r, m = S.m, gi = coppia(r, m)[lato - 1];
  if (r + 1 < R && S.vinc[r + 1][m >> 1] != null) { avviso('LA SFIDA DOPO È GIÀ DECISA: NON SI PUÒ CAMBIARE'); return; }
  clearTimeout(tChat); fermaVoto();
  if (S.vinc[r][m] === gi) { S.vinc[r][m] = null; fermaAuto(); suono.annulla(); salva(); aggiorna(); return; }
  chiudi(true);
  S.vinc[r][m] = gi; tScelta = Date.now();
  if (r === R - 1) suono.campione(); else suono.passa();
  salva(); aggiorna(); partiAuto();
}
let tAuto = 0, tScelta = 0;
function fermaAuto() { if (tAuto) clearTimeout(tAuto); tAuto = 0; $('#auto').classList.remove('on'); }
function partiAuto() {                               // dopo qualche secondo si passa da soli alla sfida successiva (ESC la ferma)
  fermaAuto(); if (!(AUTO > 0)) return;
  const k = chiave(S.r, S.m), ms = S.r === R - 1 ? AUTO + (PUBBLICO ? 1200 : 3000) : AUTO, a = $('#auto');
  a.querySelector('span').textContent = S.m + 1 < sfide(S.r) ? 'PROSSIMA SFIDA' : S.r + 1 < R ? 'PROSSIMO TURNO' : 'IL CAMPIONE';
  a.style.setProperty('--auto', ms + 'ms'); void a.offsetWidth; a.classList.add('on');
  tAuto = setTimeout(() => { tAuto = 0; a.classList.remove('on'); if (S.fase === 'sfida' && chiave(S.r, S.m) === k && latoVinto() && !$('#aiuto').classList.contains('on') && !$('#tabellone').classList.contains('on')) avanti(); }, ms);
}
let tAzz = 0;
function azzeraVoti() {
  if (S.fase !== 'sfida') return;
  const v = V(); v.u = {}; v.m = [0, 0]; v.osp = {}; v.noAuto = true; tAzz = 0; fermaVoto(); salva(); aggiorna(); avviso('VOTI DELLA SFIDA AZZERATI');
}
function azzeraSfida() {                             // dal tasto 0: serve premerlo due volte
  if (S.fase !== 'sfida') return;
  if (Date.now() - tAzz < 2500) azzeraVoti();
  else { tAzz = Date.now(); avviso('PREMI ANCORA 0 PER AZZERARE I VOTI'); }
}
function azzeraTutto() {
  fermaAuto(); fermaVoto(); clearTimeout(tChat); $('#tabellone').classList.remove('on');
  S = nuovo(); salva(); aiuto(false); render();
}
let tAvv = 0, tAnn = 0;
function avviso(t) {
  if (regiaFuori()) { spedisci({ tipo: 'avviso', testo: t }); return; }      // con la regia in una finestra a parte gli avvisi vanno lì, non in onda
  const a = $('#avviso'); a.textContent = t; a.classList.add('on'); clearTimeout(tAvv); tAvv = setTimeout(() => a.classList.remove('on'), 2600);
}
function annuncio(html, cls) {
  const a = $('#annuncio'); a.className = ''; void a.offsetWidth; a.innerHTML = html; a.className = 'on ' + (cls || '');
  const b = a.querySelector('b'); if (b) { let f = 48; b.style.fontSize = f + 'px'; while (f > 24 && b.scrollWidth > 1500) { f -= 4; b.style.fontSize = f + 'px'; } }
  clearTimeout(tAnn); tAnn = setTimeout(() => { a.className = ''; }, cls === 'chat' ? 3200 : 1900);
}
function tocco(l) {                                  // clic o tocco su una scheda. Copia pubblica: a scelta fatta un altro tocco manda avanti subito (per cambiare c'è ANNULLA)
  if (PUBBLICO && S.fase === 'sfida' && latoVinto()) { if (Date.now() - tScelta > 500) avanti(); return; }
  passa(l);
}
$('#c1').addEventListener('click', () => tocco(1)); $('#c2').addEventListener('click', () => tocco(2));
function annullaScelta() {                           // copia pubblica: toglie l'ultima scelta fatta e riporta a quella sfida
  if (!S.ord || S.fase === 'intro') return;
  let r = S.r, m = S.m;
  if (S.fase === 'campione') { r = R - 1; m = 0; }
  else if (S.fase === 'cartello' || !latoVinto()) {
    if (S.fase === 'sfida' && m > 0) m--;
    else if (r > 0) { r--; m = sfide(r) - 1; }
    else { avviso('NON C’È ANCORA NIENTE DA ANNULLARE'); return; }
  }
  S.vinc[r][m] = null; suono.annulla(); vai('sfida', r, m);
}

/* ------------------------------------------------------------------ il campione e il podio */
function renderCampione() {
  const camp = vincitore(R - 1, 0), fin = coppia(R - 1, 0), box = $('#podio'); box.innerHTML = '';
  const posto = (gi, cls, et, max) => {
    if (gi == null) return;
    const p = G[gi], d = document.createElement('div'); d.className = 'pd ' + cls;
    d.innerHTML = `<div class="et">${et}</div>`;
    d.appendChild(figura(p));
    const t = document.createElement('div'); t.className = 'targa'; t.innerHTML = '<span></span>'; nomeConLink(t.firstChild, p); d.appendChild(t);
    box.appendChild(d); adatta(t.firstChild, max, 12);
  };
  posto(fin.find(g => g !== camp), 'secondo', '2° POSTO', 24);
  posto(camp, 'primo', esc(PUBBLICO ? (D.etichettaCampionePubblico || 'IL TUO CAMPIONE') : (D.etichettaCampione || 'CAMPIONE DEL CONDOMINIO')), 48);
  if (R >= 2) [0, 1].forEach(m => { const c = coppia(R - 2, m), w = vincitore(R - 2, m); posto(c.find(g => g !== w), 'terzo t' + m, '3° POSTO', 16); });
  const co = $('#coriandoli'); co.innerHTML = '';
  for (let i = 0; i < 60; i++) { const c = document.createElement('i'), g = [12, 18, 24][i % 3]; c.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;width:${g}px;height:${g}px;background:${['#19c8f0', '#ff535c', '#fff', '#0064ff'][i % 4]};animation-delay:${(Math.random() * 4).toFixed(2)}s;animation-duration:${(3 + Math.random() * 3).toFixed(2)}s`; co.appendChild(c); }
  if (PUBBLICO) { const et = box.querySelector('.primo .et'); if (et) adatta(et, 24, 14); confrontoLive(camp); }
}
/* ------------------------------------------------------------------ pannello «PERCENTUALI» (copia pubblica): sta fuori dal palco, così si legge anche sul telefono */
function apriPercentuali() {
  let d = $('#perc');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'perc'; d.setAttribute('aria-label', 'Come ha scelto il pubblico');
    d.innerHTML = '<div class="ptesta"><div><h2></h2><p>aggiornate ogni 15 minuti circa</p></div><button class="px" aria-label="Chiudi">✕</button></div><ol></ol>';
    d.querySelector('.px').onclick = () => d.close();
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    document.body.appendChild(d);
  }
  riempiPercentuali(); if (!d.open) d.showModal(); d.querySelector('ol').scrollTop = 0;
}
function riempiPercentuali() {
  const d = $('#perc'), st = conti(), camp = S.ord ? vincitore(R - 1, 0) : null, ol = d.querySelector('ol'), su = ol.scrollTop;
  d.querySelector('h2').textContent = `COME HA SCELTO IL PUBBLICO · SU ${st.partite} ${st.partite === 1 ? 'PARTITA' : 'PARTITE'}`;
  const righe = G.map((p, i) => { const x = st.di(p.id), n = x.w + x.l; return { p, i, win: n ? x.w / n : -1, camp: st.partite ? Math.min(1, x.c / st.partite) : 0 }; })
    .sort((a, b) => b.win - a.win || b.camp - a.camp || a.i - b.i);
  ol.innerHTML = '';
  righe.forEach((x, k) => {
    const li = document.createElement('li'), pc = x.win < 0 ? null : Math.round(x.win * 100); li.className = x.i === camp ? 'mio' : '';
    li.innerHTML = `<span class="pos">${k + 1}</span><div class="mini"></div><div class="chi">${x.i === camp ? '<em>IL TUO CAMPIONE</em>' : ''}<span class="nm"></span>
      <div class="barra"><u><i style="width:${pc || 0}%"></i></u><b>${pc == null ? '–' : pc + '%'}</b></div><span class="cn">CAMPIONE NEL ${Math.round(x.camp * 100)}%</span></div>`;
    const f = figura(x.p, 'copri'), cr = f.querySelector('.cred'); li.querySelector('.mini').appendChild(f);
    if (cr) li.querySelector('.chi').appendChild(cr);          // la fonte dell'immagine resta scritta, sotto i numeri
    nomeConLink(li.querySelector('.nm'), x.p); ol.appendChild(li);
  });
  ol.scrollTop = su;
}

let liveChiesto = false;
function confrontoLive(camp) {                       // copia pubblica: a live fatta, accanto al podio compare chi ha vinto in diretta (file risultati/<id>.js)
  const box = $('#plive');
  const fai = () => {
    const ris = (window.EJOYFUFU_RISULTATI || {})[ID], p = ris && G.find(g => g.id === ris.campione);
    box.classList.toggle('nasc', !p); if (!p) return;
    box.innerHTML = '<div class="et">IN LIVE HA VINTO</div>'; box.appendChild(figura(p));
    const t = document.createElement('div'); t.className = 'targa'; t.innerHTML = `<span>${esc(p.nome)}</span>`; box.appendChild(t); adatta(t.firstChild, 16, 10);
    const u = document.createElement('div'); u.className = 'come'; u.textContent = camp != null && G[camp] === p ? 'COME TE!' : 'TU HAI SCELTO ALTRO'; box.appendChild(u);
  };
  if (liveChiesto) return fai(); liveChiesto = true;
  const s = document.createElement('script'); s.src = BASE + 'risultati/' + ID + '.js'; s.onload = fai; s.onerror = () => {}; document.head.appendChild(s);
}

/* ------------------------------------------------------------------ risultato della live: servirà alla copia pubblica per il confronto */
function risultato() {
  const id = gi => gi == null ? null : G[gi].id, sf = [];
  for (let r = 0; r < R; r++) for (let m = 0; m < sfide(r); m++) {
    const c = coppia(r, m), v = S.voti[chiave(r, m)], e = v ? esito(v) : { C: [0, 0] }, osp = {};
    if (v) for (const j in v.osp) if (OSPITI[j]) osp[OSPITI[j]] = id(c[v.osp[j] - 1]);
    sf.push({ r, m, a: id(c[0]), b: id(c[1]), v: id(vincitore(r, m)), chat: e.C, ospiti: osp });
  }
  const fin = coppia(R - 1, 0), camp = vincitore(R - 1, 0);
  return { torneo: ID, titolo: ((D.titolo || '') + ' ' + (D.titolo2 || '')).trim(), data: new Date().toISOString().slice(0, 10), concorrenti: N, campione: id(camp), finalista: id(fin.find(g => g !== camp)),
    semifinalisti: R >= 2 ? [0, 1].map(m => id(coppia(R - 2, m).find(g => g !== vincitore(R - 2, m)))) : [], ordine: S.ord.map(id), sfide: sf };
}
function salvaRisultato() {
  if (!S.ord || vincitore(R - 1, 0) == null) { avviso('IL RISULTATO SI SALVA A TORNEO FINITO'); return; }
  const nome = ID + '.js', testo = '/* risultato della live: scritto dal gioco con «SALVA RISULTATO». Va nella cartella risultati/ */\nwindow.EJOYFUFU_RISULTATI = window.EJOYFUFU_RISULTATI || {};\nwindow.EJOYFUFU_RISULTATI[' + JSON.stringify(ID) + '] = ' + JSON.stringify(risultato()).replace(/\{"r":/g, '\n{"r":') + ';\n';
  const scarica = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([testo], { type: 'text/javascript' })); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); avviso('SCARICATO ' + nome.toUpperCase() + ': VA IN «RISULTATI»'); };
  if (location.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname))     // con AVVIA E-JOYFUFU il file va da solo al suo posto
    fetch('/salva-risultato?torneo=' + encodeURIComponent(ID), { method: 'POST', body: testo }).then(r => { if (!r.ok) throw 0; avviso('RISULTATO SALVATO IN RISULTATI/' + nome.toUpperCase()); }).catch(scarica);
  else scarica();
}

/* ------------------------------------------------------------------ tabellone (tasto B) */
function tabellone(on) {
  const t = $('#tabellone'); on = on == null ? !t.classList.contains('on') : on;
  if (on && !S.ord) { avviso('IL TABELLONE C’È DOPO IL SORTEGGIO'); return; }
  if (on) { fermaAuto(); fermaVoto(); }
  t.classList.toggle('on', on); if (on) renderTab(); regia();
}
function renderTab() {
  const W = 1900, H = 900, FW = 230, box = $('#bcampo'), meta = N / 2, C = R - 1;      // C colonne per lato, poi i due finalisti al centro
  const k0 = Math.max(0, 6 - R);                                   // con meno di 64 concorrenti si parte dalle misure più grandi
  const alt = [24, 32, 44, 56, 68, 80], car = [9, 11, 13, 15, 17, 19];
  const LC = [118, 132, 150, 170, 190].slice(k0).map(x => x + k0 * 16), cum = LC.map((_, i) => LC.slice(0, i).reduce((a, b) => a + b, 0));
  const colX = (lato, r) => r === C ? (lato ? W / 2 + 8 : W / 2 - 8 - FW) : (lato ? W - cum[r] - LC[r] : cum[r]);
  const y = (r, j) => (j + .5) * H / (meta >> r);
  let h = '', linee = '';
  for (let lato = 0; lato < 2; lato++) for (let r = 0; r <= C; r++) {
    const n = meta >> r, w = r === C ? FW : LC[r] - 14, x = colX(lato, r) + (r === C ? 0 : lato ? 14 : 0);
    for (let j = 0; j < n; j++) {
      const g = lato * n + j, gi = r === 0 ? S.ord[g] : S.vinc[r - 1][g], win = S.vinc[r][g >> 1];
      const cls = gi == null ? ' vuoto' : win == null ? '' : win === gi ? ' ok' : ' out';
      const cur = S.fase === 'sfida' && r === S.r && (g >> 1) === S.m && gi != null && win == null ? ' cur' : '';
      const a = alt[r + k0], f = car[r + k0];
      h += `<div class="sl${cls}${cur}${lato ? ' dx' : ''}${r === C ? ' fin' : ''}" style="left:${x}px;top:${(y(r, j) - a / 2).toFixed(1)}px;width:${w}px;height:${a}px;font-size:${f}px">${gi == null ? '' : esc(corto(G[gi]))}</div>`;
      if (r < C && j % 2 === 0) {                                   // il gomito che porta la coppia alla casella del turno dopo
        const xe = lato ? x - 2 : x + w + 2, xm = lato ? x - 8 : x + w + 8, xn = lato ? x - 14 : x + w + 14, ym = (y(r, j) + y(r, j + 1)) / 2;
        linee += `<path d="M${xe},${y(r, j).toFixed(1)}H${xm}V${y(r, j + 1).toFixed(1)}H${xe}M${xm},${ym.toFixed(1)}H${xn}"/>`;
      }
    }
  }
  const camp = vincitore(R - 1, 0);
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${linee}</svg>` + h + `<div class="bfinale">FINALE</div><div class="bcamp${camp == null ? ' vuoto' : ''}"><div class="et">CAMPIONE</div><div class="bf"></div><div class="bn">${camp == null ? '?' : esc(G[camp].nome)}</div></div>`;
  if (camp != null) box.querySelector('.bf').appendChild(figura(G[camp]));
  box.querySelectorAll('.sl').forEach(e => { let f = parseFloat(e.style.fontSize); while (f > 7 && e.scrollWidth > e.clientWidth + 1) { f -= 1; e.style.fontSize = f + 'px'; } });   // i nomi lunghi si stringono
  const fatte = S.vinc.reduce((a, v) => a + v.filter(x => x != null).length, 0);
  $('#bsub').textContent = camp != null ? 'PARTITA FINITA' : PUBBLICO ? `SFIDA ${S.m + 1} SU ${sfide(S.r)} · ${turno(S.r)}` : `${turno(S.r)} · ${fatte} SFIDE SU ${N - 1}`;
}

/* ------------------------------------------------------------------ navigazione */
let tAvanti = 0;
function avanti() {
  if ($('#aiuto').classList.contains('on')) return;
  const ora = Date.now(); if (ora - tAvanti < 400) return; tAvanti = ora;      // doppia pressione per sbaglio: la seconda non conta
  if ($('#tabellone').classList.contains('on')) { tabellone(false); return; }
  if (S.fase === 'intro') { if (S.torna || haProgressi()) riprendi(); else inizia(); }
  else if (S.fase === 'cartello') vai('sfida', S.r, 0);
  else if (S.fase === 'sfida') {
    const v = V(), st = v.stato;
    if (latoVinto()) {
      registraSfida(S.r, S.m); if (S.r === R - 1) registraFine();
      if (S.m + 1 < sfide(S.r)) vai('sfida', S.r, S.m + 1);
      else if (S.r + 1 < R) vai('cartello', S.r + 1, 0);
      else vai('campione');
    }
    else if (PUBBLICO) avviso('TOCCA LA SCHEDA CHE PREFERISCI');
    else if (st === 'attesa' || (st === 'pausa' && !esito(v).tot)) apri();
    else if (st !== 'chiuso') { if (!appenaAperto()) chiudi(); }
    else avviso('CLICCA SULLA SCHEDA DI CHI PASSA IL TURNO');
  }
}
function indietro() {
  if ($('#tabellone').classList.contains('on')) { tabellone(false); return; }
  if (S.fase === 'sfida') {
    const v = V();
    if (latoVinto()) passa(latoVinto());                                           // annulla chi è passato
    else if (v.stato === 'chiuso') { clearTimeout(tChat); v.stato = 'pausa'; salva(); aggiorna(); }      // riapre: con SPAZIO il voto riparte
    else if (S.m > 0) vai('sfida', S.r, S.m - 1);
    else vai('cartello', S.r, 0);
  }
  else if (S.fase === 'cartello') { if (S.r > 0) vai('sfida', S.r - 1, sfide(S.r - 1) - 1); else { S.torna = 'cartello'; vai('intro'); } }
  else if (S.fase === 'campione') vai('sfida', R - 1, 0);
}
function inizia() {
  S = nuovo(); S.pid = nuovoId(); S.spedite = {}; S.ord = sorteggio(); S.vinc = [...Array(R)].map((_, r) => new Array(sfide(r)).fill(null));
  if (QS.get('chat') !== 'no') collegaDaCampo(); visti = ''; vai('cartello', 0, 0); suono.apre();
}
function riprendi() {
  if (QS.get('chat') !== 'no') collegaDaCampo();
  if (!S.ord) { inizia(); return; }
  const f = S.torna && S.torna !== 'intro' ? S.torna : 'sfida'; delete S.torna; vai(f);
  if (PUBBLICO && S.fase === 'sfida' && latoVinto()) partiAuto();      // ripresa su una sfida già scelta: si va avanti da soli
}
function schermoIntero() {
  if (document.fullscreenElement) document.exitFullscreen();
  else (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen || (() => {})).call(document.documentElement);
}
function aiuto(on) { fermaAuto(); fermaVoto(); $('#aiuto').classList.toggle('on', on == null ? !$('#aiuto').classList.contains('on') : on); $('#bazzera').dataset.sicuro = ''; $('#bazzera').textContent = 'AZZERA TUTTA LA PARTITA'; }
function dueTempi(b, testo, fai) {                   // pulsanti pericolosi: il primo clic chiede conferma
  if (b.dataset.sicuro === '1') { b.dataset.sicuro = ''; fai(); return; }
  const prima = b.textContent; b.dataset.sicuro = '1'; b.textContent = testo;
  setTimeout(() => { if (b.dataset.sicuro === '1') { b.dataset.sicuro = ''; b.textContent = prima; } }, 3500);
}
function regia() {
  const inS = S.fase === 'sfida', st = inS ? V().stato : '', lv = inS ? latoVinto() : 0, tab = $('#tabellone').classList.contains('on');
  $('#gspazio').textContent = { attesa: 'APRI IL VOTO', aperto: 'PAUSA', pausa: 'RIPRENDI', chiuso: 'RIAPRI IL VOTO' }[st] || 'APRI IL VOTO';
  $('#gspazio').disabled = !!lv;
  let nx = 'AVANTI ▶';
  if (tab) nx = 'CHIUDI TABELLONE';
  else if (S.fase === 'cartello') nx = 'VIA ALLE SFIDE ▶';
  else if (inS) nx = lv ? (S.m + 1 < sfide(S.r) ? 'PROSSIMA SFIDA ▶' : S.r + 1 < R ? 'PROSSIMO TURNO ▶' : 'IL CAMPIONE ▶') : st === 'attesa' ? (tVoto ? 'APRI SUBITO ▶' : 'APRI IL VOTO ▶') : st === 'chiuso' ? 'SCEGLI CHI PASSA' : 'CHIUDI IL VOTO ▶';
  $('#gnext').textContent = nx; $('#gnext').disabled = S.fase === 'campione' && !tab;
  $('#gesito').disabled = st === 'chiuso' || st === '';
  $('#gv1').classList.toggle('acceso', lv === 1); $('#gv2').classList.toggle('acceso', lv === 2);
  const mg = inS ? maggioranza() : { c: [0, 0], n: 0 };
  $('#gv1').classList.toggle('sugg', !lv && mg.n === 1); $('#gv2').classList.toggle('sugg', !lv && mg.n === 2);
  $('#gmagg').textContent = OSPITI.length ? `LIVE + CONDOMINIO  ${mg.c[0]} – ${mg.c[1]}` : '';
  if (inS) { const [a, b] = coppia(S.r, S.m); $('#gv1').textContent = '◀ ' + corto(G[a]); $('#gv2').textContent = corto(G[b]) + ' ▶'; }
  document.querySelectorAll('#gospiti button').forEach(b => b.classList.toggle('acceso', inS && V().osp[b.dataset.j] === +b.dataset.n));
  $('#gdemo').classList.toggle('acceso', demo); $('#gtab').classList.toggle('acceso', tab);
  $('#gsuoni').classList.toggle('acceso', !muto); $('#gsuoni').textContent = muto ? 'MUTO' : 'SUONI';
  if (PUBBLICO) {
    $('#ptab').textContent = tab ? 'CHIUDI' : 'TABELLONE'; $('#psuoni').textContent = muto ? 'MUTO' : 'SUONI'; $('#psuoni').classList.toggle('scuro', muto);
    document.querySelectorAll('.pannulla').forEach(b => { b.disabled = inS && !lv && S.r === 0 && S.m === 0; });
  }
  pubblica();
}

/* ------------------------------------------------------------------ regia in una finestra a parte (regia.html)
   Il gioco resta l'unica fonte: tiene partita, tempi e chat. La finestra di regia legge lo stato e manda i comandi.
   Due strade insieme: BroadcastChannel (finestre dello stesso browser) e il ponte del server locale di «AVVIA E-JOYFUFU»
   (gioco nella sorgente browser di OBS, regia nel browser). Finché una regia a parte è collegata, il menu sul palco non compare. */
const IST = Math.random().toString(36).slice(2, 10);               // questa finestra del gioco
const LOCALE = /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
let bcRegia = null, ponte = !PUBBLICO && LOCALE, nSeq = 0, tPub = 0;
const regie = {}, cmdVisti = [];                                   // finestre di regia sentite di recente · comandi già eseguiti (arrivano da due strade)
function regiaFuori() { const ora = Date.now(); for (const k in regie) if (ora - Math.max(regie[k].bc || 0, regie[k].ponte || 0) < 6000) return true; return false; }
function servePonte() { const ora = Date.now(); for (const k in regie) if (ora - (regie[k].ponte || 0) < 6000 && ora - (regie[k].bc || 0) >= 6000) return true; return false; }
function spedisci(msg, comunque) {
  msg.t = ID; msg.da = 'gioco'; msg.ist = IST; msg.seq = ++nSeq;
  if (bcRegia) try { bcRegia.postMessage(msg); } catch (e) {}
  if (ponte && (comunque || servePonte())) fetch(BASE + 'regia/invia?t=' + ID + '&da=gioco', { method: 'POST', body: JSON.stringify(msg) }).catch(() => {});
}
function istantanea() {                              // quello che la finestra di regia mostra: le etichette sono le stesse del menu sul palco
  const o = { tipo: 'stato', ora: Date.now(), obs: !!window.obsstudio, fase: S.fase, titolo: ((D.titolo || '') + ' ' + (D.titolo2 || '')).trim(), ospiti: OSPITI,
    chat: chat.stato, canale: chat.canale, campo: $('#canale').value, live: LIVE, demo, muto, tab: $('#tabellone').classList.contains('on'), aiuto: $('#aiuto').classList.contains('on'),
    riprendi: !!S.torna || haProgressi(), finita: !!S.ord && vincitore(R - 1, 0) != null, avanti: $('#gnext').textContent, avantiNo: $('#gnext').disabled, spazio: $('#gspazio').textContent };
  if (S.ord) { o.turno = turno(S.r); o.m = S.m; o.sfide = sfide(S.r); o.finale = S.r === R - 1; }
  if (o.finita) o.campione = G[vincitore(R - 1, 0)].nome;
  if (S.ord && S.fase === 'sfida') {
    const v = V(), e = esito(v), mg = maggioranza();
    Object.assign(o, { nomi: coppia(S.r, S.m).map(gi => G[gi].nome), stato: v.stato, resta: v.stato === 'aperto' ? v.fine - o.ora : v.stato === 'chiuso' ? 0 : v.resta, dur: durata(S.r), coda: CODA,
      C: e.C, tot: e.tot, scelta: v.stato === 'chiuso' && e.n ? e.n : 0, osp: v.osp, vinto: latoVinto(), magg: mg.c, sugg: mg.n, autoAvanti: !!tAuto, autoVoto: !!tVoto });
  }
  return o;
}
function pubblica(subito) {                          // lo stato va alla regia a parte: subito dopo un comando, altrimenti al massimo 6-7 volte al secondo
  if (!regiaFuori()) return;
  if (subito || document.hidden) { clearTimeout(tPub); tPub = 0; spedisci(istantanea()); }
  else if (!tPub) tPub = setTimeout(() => { tPub = 0; spedisci(istantanea()); }, 150);
}
function segnaRegia() {
  const ora = Date.now(); for (const k in regie) if (ora - Math.max(regie[k].bc || 0, regie[k].ponte || 0) >= 6000) delete regie[k];
  stage.classList.toggle('fuori', regiaFuori());
}
const lato = x => x === 1 || x === 2;
const COMANDI = {                                    // i soli comandi che la regia a parte può dare
  avanti, indietro, spazio, inizia, riprendi,
  chiudi: () => chiudi(),
  tempo: ms => { if (ms === 15000 || ms === -15000) piuTempo(ms); },
  passa: l => { if (lato(l)) passa(l); },
  ospite: (j, n) => { if (Number.isInteger(j) && lato(n)) votoOspite(j, n); },
  mano: (n, d) => { if (lato(n) && (d === 1 || d === -1) && S.fase === 'sfida' && V().stato !== 'chiuso') manuale(n, d); },
  azzera: () => azzeraVoti(),
  ferma: () => { if (tAuto) { fermaAuto(); avviso('AVANZAMENTO FERMATO: AVANTI PER CONTINUARE'); } },
  tabellone: () => tabellone(), suoni: () => suoni(), demo: () => cambiaDemo(), salva: () => salvaRisultato(),
  aiuto: () => aiuto(false), daCapo: () => azzeraTutto(),
  canale: c => { const v = String(c == null ? '' : c).slice(0, 40); $('#canale').value = v; collega(v); }
};
function riceviRegia(msg, via) {
  if (!msg || msg.t !== ID || msg.da !== 'regia' || typeof msg.id !== 'string') return;
  if (msg.tipo === 'via') { delete regie[msg.id]; segnaRegia(); return; }
  (regie[msg.id] = regie[msg.id] || {})[via] = Date.now(); segnaRegia();
  if (msg.tipo === 'cmd' && typeof msg.k === 'string' && (!msg.per || msg.per === IST) && !cmdVisti.includes(msg.k) && Object.prototype.hasOwnProperty.call(COMANDI, msg.c)) {
    cmdVisti.push(msg.k); if (cmdVisti.length > 80) cmdVisti.shift();
    try { COMANDI[msg.c].apply(null, Array.isArray(msg.a) ? msg.a.slice(0, 2) : []); } catch (e) { console.error(e); }
  }
  pubblica(true);                                    // a ogni messaggio (anche al solo «ci sono») la regia riceve lo stato fresco
}
if (!PUBBLICO) {
  try { bcRegia = new BroadcastChannel('ejoyfufu_' + ID); bcRegia.onmessage = e => riceviRegia(e.data, 'bc'); } catch (e) {}
  if (ponte) try {
    const es = new EventSource(BASE + 'regia/eventi?t=' + ID + '&ruolo=gioco');
    es.onmessage = e => { try { riceviRegia(JSON.parse(e.data), 'ponte'); } catch (x) {} };
    es.onopen = () => spedisci(istantanea(), true);                       // «eccomi»: dopo un ricarico la regia aperta ritrova subito il gioco
    es.onerror = () => { if (es.readyState === 2) ponte = false; };       // server senza ponte (o vecchio): si resta con le finestre dello stesso browser
  } catch (e) { ponte = false; }
  setInterval(segnaRegia, 1000);
  addEventListener('pagehide', () => {                // ricarico o chiusura: il gioco saluta, così la regia non resta agganciata alla finestra di prima
    const m = { tipo: 'via', t: ID, da: 'gioco', ist: IST, seq: ++nSeq };
    if (bcRegia) try { bcRegia.postMessage(m); } catch (e) {}
    if (LOCALE && navigator.sendBeacon) try { navigator.sendBeacon(BASE + 'regia/invia?t=' + ID + '&da=gioco', JSON.stringify(m)); } catch (e) {}
  });
}
function apriRegia() {                               // tasto R o pulsante del menu
  if (PUBBLICO || window.obsstudio) return;
  if (!window.open(BASE + 'regia.html?t=' + encodeURIComponent(ID), 'ejoyfufu_regia_' + ID, 'popup=yes,width=660,height=920')) avviso('IL BROWSER HA BLOCCATO LA FINESTRA: APRI «REGIA» DALL’ELENCO DEI TORNEI');
}

let demo = QS.get('demo') === '1', nDemo = 0;
function cambiaDemo() { demo = !demo; regia(); avviso(demo ? 'VOTI DI PROVA ACCESI' : 'VOTI DI PROVA SPENTI'); }
setInterval(() => {                                  // voti finti: chi è più in alto nell'elenco ne prende di più
  if (!demo || S.fase !== 'sfida' || V().stato !== 'aperto') return;
  const [a, b] = coppia(S.r, S.m), pa = 1 / (a + 6), pb = 1 / (b + 6);
  vota('demo' + (nDemo++ % 400), Math.random() < pa / (pa + pb) ? 1 : 2);
}, 140);

$('#gback').onclick = indietro; $('#gnext').onclick = avanti; $('#gspazio').onclick = spazio; $('#gpiu').onclick = () => piuTempo(15000);
$('#gesito').onclick = () => chiudi(); $('#gv1').onclick = () => passa(1); $('#gv2').onclick = () => passa(2);
$('#gtab').onclick = () => tabellone(); $('#ghelp').onclick = () => aiuto(); $('#gfs').onclick = schermoIntero; $('#gsuoni').onclick = () => suoni();
$('#gsalva').onclick = salvaRisultato;
$('#gdemo').onclick = cambiaDemo; if ($('#gfuori')) $('#gfuori').onclick = apriRegia;
$('#gospiti').addEventListener('click', e => { const b = e.target.closest('button'); if (b) votoOspite(+b.dataset.j, +b.dataset.n); });
$('#bchiudi').onclick = () => aiuto(false);
$('#bazzera').onclick = e => dueTempi(e.currentTarget, 'SICURO? CLICCA ANCORA', azzeraTutto);
$('#binizia').onclick = e => { if (S.torna || haProgressi()) dueTempi(e.currentTarget, 'SICURO? DA CAPO', inizia); else inizia(); };
$('#briprendi').onclick = riprendi;
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b) b.blur(); });
if (PUBBLICO) {                                      // copia pubblica: tre pulsanti in alto, ANNULLA e RIGIOCA; i cartelli e il tabellone si superano con un tocco
  $('#ptab').onclick = e => { e.stopPropagation(); tabellone(); }; $('#psuoni').onclick = () => suoni(); $('#prigioca').onclick = inizia;
  document.querySelectorAll('.pannulla').forEach(b => { b.onclick = annullaScelta; });
  const bp = document.createElement('button'); bp.className = 'btn'; bp.id = 'pperc'; bp.textContent = 'PERCENTUALI'; bp.onclick = apriPercentuali; $('#prigioca').after(bp);
  const esci = document.documentElement.dataset.esci; if (esci) $('#pesci').href = esci; else $('#pesci').classList.add('nasc');
  $('#cartello').addEventListener('click', e => { if (!e.target.closest('a') && Date.now() - tFase > 600) avanti(); });
  $('#tabellone').addEventListener('click', () => tabellone(false));
  const stringi = () => document.querySelectorAll('.testa .etichetta').forEach(e => adatta(e, 32, 16));      // il titolo lascia il posto ai pulsanti
  stringi(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(stringi);
}
let tMouse = 0, sopra = false;
const nascondi = () => { clearTimeout(tMouse); tMouse = setTimeout(() => { if (!sopra) stage.classList.remove('mouse'); }, 1100); };   // il menu sparisce poco dopo che il mouse si ferma
stage.addEventListener('mousemove', () => { stage.classList.add('mouse'); nascondi(); });
$('#regia').addEventListener('mouseenter', () => { sopra = true; });
$('#regia').addEventListener('mouseleave', () => { sopra = false; nascondi(); });
/* maniglia: il menu si trascina dove si vuole e resta lì (anche dopo un ricarico); doppio clic = torna al suo posto */
(() => {
  const rg = $('#regia'), mn = $('#gmaniglia'), KP = 'ejoyfufu_menu', PRIMA = { x: 360, y: 900 };
  const metti = p => { const x = lim(p.x, 0, 1920 - rg.offsetWidth), y = lim(p.y, 0, 1080 - Math.min(rg.offsetHeight, 200)); rg.style.left = x + 'px'; rg.style.top = y + 'px'; return { x, y }; };
  let pos = PRIMA; try { const s = JSON.parse(localStorage.getItem(KP)); if (s && isFinite(s.x) && isFinite(s.y)) pos = s; } catch (e) {}
  requestAnimationFrame(() => { pos = metti(pos); });
  let da = null;
  mn.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    da = { mx: e.clientX, my: e.clientY, x: pos.x, y: pos.y, sc: stage.getBoundingClientRect().width / 1920 };
    mn.setPointerCapture(e.pointerId); rg.classList.add('trascina'); e.preventDefault();
  });
  mn.addEventListener('pointermove', e => { if (da) pos = metti({ x: da.x + (e.clientX - da.mx) / da.sc, y: da.y + (e.clientY - da.my) / da.sc }); });
  const fine = () => { if (!da) return; da = null; rg.classList.remove('trascina'); try { localStorage.setItem(KP, JSON.stringify(pos)); } catch (e) {} nascondi(); };
  mn.addEventListener('pointerup', fine); mn.addEventListener('pointercancel', fine);
  mn.addEventListener('dblclick', () => { pos = metti(PRIMA); try { localStorage.removeItem(KP); } catch (e) {} });
})();

addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Enter') collegaDaCampo(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, cod = e.code;
  if (PUBBLICO && $('#perc') && $('#perc').open) return;      // pannello percentuali aperto: ESC lo chiude (da sé), gli altri tasti non giocano
  if (PUBBLICO) {                                    // copia pubblica: frecce = scegli a sinistra o a destra, INVIO = avanti. Nessun tasto di regia
    const tab = $('#tabellone').classList.contains('on'), scelta = S.fase === 'sfida' && !tab && !latoVinto();
    if (k === 'Escape') tabellone(false);
    else if (k === 'b') tabellone();
    else if (k === 's') suoni();
    else if (k === 'f') schermoIntero();
    else if (k === 'Backspace') annullaScelta();
    else if (scelta && (k === 'ArrowLeft' || k === 'a' || k === '1')) passa(1);
    else if (scelta && (k === 'ArrowRight' || k === 'l' || k === '2')) passa(2);
    else if (k === 'ArrowRight' || k === 'Enter' || k === ' ') { e.preventDefault(); if (!scelta) avanti(); }
    return;
  }
  if (k === 'h' || k === '?') aiuto();
  else if (k === 'Escape') { if ($('#aiuto').classList.contains('on')) aiuto(false); else if (tAuto) { fermaAuto(); avviso('AVANZAMENTO FERMATO: → PER CONTINUARE'); } else tabellone(false); }
  else if ($('#aiuto').classList.contains('on')) return;
  else if (k === 'ArrowRight' || k === 'Enter') avanti();
  else if (k === 'ArrowLeft') indietro();
  else if (k === ' ') { e.preventDefault(); spazio(); }
  else if (k === 'e') chiudi();
  else if (k === 't') piuTempo(e.shiftKey ? -15000 : 15000);
  else if (k === 'a') passa(1);
  else if (k === 'l') passa(2);
  else if (k === 'b') tabellone();
  else if (k === 's') suoni();
  else if (k === 'f') schermoIntero();
  else if (k === 'd') cambiaDemo();
  else if (k === 'r') apriRegia();
  else if (/^(Digit|Numpad)[12]$/.test(cod)) { if (S.fase === 'sfida' && V().stato !== 'chiuso') manuale(+cod.slice(-1), e.shiftKey ? -1 : 1); }
  else if (/^Digit[3-8]$/.test(cod)) votoOspite(+cod.slice(-1) - 3, e.shiftKey ? 2 : 1);      // ospiti in live: 3-8 = sinistra, MAIUSC = destra
  else if (cod === 'Digit0' || cod === 'Numpad0') azzeraSfida();
});

/* ------------------------------------------------------------------ chat di Twitch (sola lettura, anonima: non serve nessun accesso) */
const chat = { ws: null, canale: '', stato: 'off', tent: 0, timer: 0 };
const LIVE = (D.canaleLive || 'marcomarzoccatwitch').toLowerCase();
const RE_VOTO = /^!?([12])$/;                                    // «!1» «!2» e anche solo «1» «2» · niente «12», «1 dai», «3»
function statoChat(st) {
  chat.stato = st;
  const t = st === 'on' ? `COLLEGATO A #${chat.canale}` : st === 'att' ? `COLLEGAMENTO A #${chat.canale}...` : 'CHAT NON COLLEGATA';
  document.querySelectorAll('.stato-chat').forEach(e => { e.innerHTML = `<span class="dot ${st === 'off' ? '' : st}"></span>${esc(t.toUpperCase())}`; });
  $('#sdot').className = 'dot ' + (st === 'off' ? '' : st);
  pubblica();
}
function collega(canale) {
  if (PUBBLICO) return;                              // la copia pubblica non si collega mai alla chat
  clearTimeout(chat.timer);
  if (chat.ws) { chat.ws.onclose = null; try { chat.ws.close(); } catch (e) {} chat.ws = null; }
  chat.canale = (canale || '').trim().toLowerCase().replace(/^#/, '').replace(/[^a-z0-9_]/g, '');
  if (!chat.canale) { statoChat('off'); return; }
  try { localStorage.setItem('ejoyfufu_canale', chat.canale); } catch (e) {}
  statoChat('att');
  let ws;
  try { ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443'); } catch (e) { statoChat('off'); return; }
  chat.ws = ws;
  ws.onopen = () => { ws.send('PASS SCHMOOPIIE'); ws.send('NICK justinfan' + Math.floor(10000 + Math.random() * 89999)); ws.send('JOIN #' + chat.canale); };
  ws.onmessage = ev => {
    for (const l of String(ev.data).split('\r\n')) {
      if (!l) continue;
      if (l.startsWith('PING')) { ws.send('PONG :tmi.twitch.tv'); continue; }
      const m = l.match(/^:([^!\s]+)!\S+ PRIVMSG #\S+ :(.*)$/);
      if (m) { const nick = m[1].toLowerCase(), c = m[2].replace(/[\u200B-\u200D\uFEFF\u{E0000}-\u{E007F}]/gu, '').trim().match(RE_VOTO); if (c && !IGNORA.has(nick)) vota(nick, +c[1], 'twitch:' + nick); continue; }
      if (/ (366|ROOMSTATE) /.test(l) || / JOIN #/.test(l)) { chat.tent = 0; statoChat('on'); }
    }
  };
  ws.onclose = () => { statoChat('att'); chat.timer = setTimeout(() => collega(chat.canale), Math.min(15000, 1000 * Math.pow(2, chat.tent++))); };
  ws.onerror = () => {};
}
function collegaDaCampo() { const v = $('#canale').value; if (v.trim() && (v.trim().toLowerCase().replace(/^#/, '') !== chat.canale || chat.stato === 'off')) collega(v); }
$('#bcollega').onclick = () => collega($('#canale').value);
$('#blive').onclick = () => { $('#canale').value = LIVE; collega(LIVE); };
let canaleIniziale = QS.get('canale') || D.canale || '';
if (!canaleIniziale) { try { canaleIniziale = localStorage.getItem('ejoyfufu_canale') || ''; } catch (e) {} }
canaleIniziale = canaleIniziale || LIVE;
$('#canale').value = canaleIniziale;
if (PUBBLICO || QS.get('chat') === 'no') statoChat('off'); else collega(canaleIniziale);

render(); programmaVoto(); caricaStatistiche();
if (!PUBBLICO) spedisci(istantanea());                 // «eccomi» anche alle regie aperte in questo stesso browser
window.EJOYFUFU_GIOCO = { risultato, salvaRisultato, vota, passa, votoOspite, avanti, indietro, stato: () => S, esito: () => esito(V()) };      // per le prove dalla console
}
})();
