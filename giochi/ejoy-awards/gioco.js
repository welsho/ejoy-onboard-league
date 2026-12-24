/* Scegli tu i tuoi E-JOY Awards: la versione per gli utenti del voto fatto in live.
   30 categorie, un voto a testa, confronto finale con la live (chat + Marco) e classifica con tutti i voti.
   La scheda resta salvata nel browser. */
(() => {
'use strict';
const CAT = window.EJOY_TGA.categorie, N = CAT.length, LIVE = window.EJOY_AWARDS_LIVE, IMG = window.EJOY_AWARDS_IMG || {};
const $ = s => document.querySelector(s);
const KEY = 'ejoy_awards_pub', QS = new URLSearchParams(location.search);
const due = n => String(n).padStart(2, '0');
function el(tag, cls, testo) { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; }

/* ------------------------------------------------------------------ memoria del browser */
const memoria = {};                                          // di riserva, se il browser non lascia salvare
function leggi(k) { try { const t = localStorage.getItem(k); if (t != null) return JSON.parse(t); } catch (e) {} return memoria[k]; }
function scrivi(k, v) { memoria[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
const lista = k => { const a = leggi(k); return Array.isArray(a) ? a : []; };

/* ------------------------------------------------------------------ la scheda */
const nuovoId = () => Math.random().toString(36).slice(2, 10);
const nuova = () => ({ id: nuovoId(), fase: 'intro', i: 0, scelte: new Array(N).fill(null), spedita: false });
function valida(s) {
  return s && ['intro', 'cat', 'fine'].includes(s.fase) && Number.isInteger(s.i) && s.i >= 0 && s.i < N &&
    Array.isArray(s.scelte) && s.scelte.length === N && s.scelte.every((j, i) => j == null || (j >= 1 && j <= CAT[i].cand.length));
}
let S = leggi(KEY); if (!valida(S)) S = nuova();
const salva = () => scrivi(KEY, S);

/* ------------------------------------------------------------------ voti del pubblico
   Scrittura: contatori Abacus (v-<categoria>-<candidato>, partite). Lettura: un JSON aggregato sul ramo «statistiche»
   del sito, più quello che questo browser ha spedito dopo l'ultimo aggiornamento. In locale o con ?stat=prova si usa il namespace «-collaudo». */
const COLLAUDO = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || QS.get('stat') === 'prova';
const NS = 'ejoyawards-pub-tga2026' + (COLLAUDO ? '-collaudo' : '');
const K_CODA = KEY + '_coda', K_INVIATI = KEY + '_inviati', K_SCHEDE = KEY + '_schede';
let aggregato = null, tCoda = 0, fermo = 0, inVolo = null;
function parti(ms) { if (!tCoda && lista(K_CODA).length) tCoda = setTimeout(spedisciUno, Math.max(ms, fermo - Date.now())); }
function spedisciUno() {                             // una richiesta ogni 400 ms (il servizio ne accetta 30 ogni 10 secondi), errori silenziosi; 8 tentativi: a volte la connessione cade
  tCoda = 0;
  const coda = lista(K_CODA), x = coda.shift(); if (!x) return;
  scrivi(K_CODA, coda);                              // si toglie prima di spedire: meglio un voto perso che contato due volte
  const riprova = () => {                            // dopo un errore (di solito troppe richieste) si ferma tutta la coda, poi si riparte da questa
    inVolo = null;
    x.p = (x.p || 0) + 1; if (x.p < 8) scrivi(K_CODA, [x].concat(lista(K_CODA)));
    clearTimeout(tCoda); tCoda = 0; fermo = Date.now() + (x.p === 1 ? 5000 : 11000); parti(400);
  };
  inVolo = x;
  try {
    fetch('https://abacus.jasoncameron.dev/hit/' + x.n + '/' + x.k, { keepalive: true })
      .then(r => { if (!r.ok) throw 0; inVolo = null; scrivi(K_INVIATI, lista(K_INVIATI).concat({ t: Date.now(), n: x.n, k: x.k }).slice(-600)); parti(400); })
      .catch(riprova);
  } catch (e) { riprova(); }
}
function accoda(chiavi) { scrivi(K_CODA, lista(K_CODA).concat(chiavi.map(k => ({ n: NS, k }))).slice(-600)); parti(0); }
function registra() {                                // a scheda finita, una volta sola per scheda
  if (S.spedita) return;
  const schede = lista(K_SCHEDE), gia = schede.includes(S.id);   // gia: spedita da un'altra finestra
  S.spedita = true; salva();
  if (gia) return;
  scrivi(K_SCHEDE, schede.concat(S.id).slice(-100));
  accoda(S.scelte.map((j, i) => j ? 'v-' + (i + 1) + '-' + j : null).filter(Boolean).concat('partite'));
}
function conti() {                                   // aggregato + eventi di questo browser non ancora compresi (spediti dopo «aggiornato» o ancora in coda)
  const da = aggregato ? Date.parse(aggregato.aggiornato) || 0 : 0;
  const v = CAT.map((c, i) => c.cand.map((_, j) => +((aggregato && aggregato.v[i] || [])[j]) || 0));
  lista(K_INVIATI).filter(x => x.t > da).concat(lista(K_CODA), inVolo ? [inVolo] : []).forEach(x => {
    if (x.n !== NS) return;
    const m = /^v-(\d+)-(\d+)$/.exec(x.k);
    if (m && v[m[1] - 1] && v[m[1] - 1][m[2] - 1] != null) v[m[1] - 1][m[2] - 1]++;
  });
  return v;
}
function caricaStatistiche() {
  fetch('https://raw.githubusercontent.com/welsho/ejoy-onboard-league/statistiche/ejoy-awards.json', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(d => { if (d && Array.isArray(d.v)) { aggregato = d; if (S.fase === 'fine') disegnaFine(); } })
    .catch(() => {});
}

/* ------------------------------------------------------------------ la live: ogni voto vale 1, chat + Marco */
const live = CAT.map((c, i) => {
  const L = LIVE.categorie[i], chat = c.cand.map((_, j) => +L.chat[j] || 0);
  const tot = chat.map((n, j) => n + (L.marco === j + 1 ? 1 : 0));
  const max = Math.max(...tot), top = max > 0 ? tot.map((n, j) => n === max ? j : -1).filter(j => j >= 0) : [];
  return { chat, tot, marco: L.marco, max, top, vince: top.length === 1 ? top[0] : null };
});
const VOTI_LIVE = live.reduce((a, l) => a + l.tot.reduce((b, n) => b + n, 0), 0);

/* ------------------------------------------------------------------ medaglie: TGA ufficiali, E-JOY (tutti i voti), la scelta di Marco */
const TGA = window.EJOY_AWARDS_TGA && Array.isArray(window.EJOY_AWARDS_TGA.v) ? window.EJOY_AWARDS_TGA : null;   // il file può mancare
const ufficiale = CAT.map((c, i) => { const n = TGA && TGA.v[i]; return Number.isInteger(n) && n >= 1 && n <= c.cand.length ? n - 1 : null; });
const MEDAGLIE = {
  tga: ['assets/tga.svg', 'Vincitore ufficiale The Game Awards'],
  ejoy: ['assets/ejoy.png', 'Il più votato contando tutti i voti'],
  marco: ['assets/marco-felice.png', 'La scelta di Marco']
};
function medaglia(tipo, muta) {                       // muta: accanto c'è già il testo che la spiega
  const m = el('span', 'medaglia m-' + tipo), i = el('img');
  i.src = MEDAGLIE[tipo][0]; i.alt = muta ? '' : MEDAGLIE[tipo][1]; m.title = MEDAGLIE[tipo][1]; m.appendChild(i);
  return m;
}
function premio(tipo, testo, muta) { const r = el('span', 'premio'); r.append(medaglia(tipo, muta), el('span', '', testo)); return r; }
function legenda() {
  const box = $('#legenda'), ul = el('ul'); box.textContent = '';
  const voci = [['ejoy', 'più votato contando tutti i voti'], ['marco', 'la scelta di Marco']];
  if (TGA) voci.unshift(['tga', 'vincitore ufficiale The Game Awards']);
  voci.forEach(([tipo, testo]) => { const li = el('li'); li.append(medaglia(tipo, true), el('span', '', testo)); ul.appendChild(li); });
  box.appendChild(ul);
  if (!TGA) return;
  const d = /^(\d{4})-(\d\d)-(\d\d)/.exec(TGA.verificato || ''), quando = d ? d[3] + '/' + d[2] + '/' + d[1] : typeof TGA.verificato === 'string' ? TGA.verificato : '';
  const p = el('p', 'fonte', 'Vincitori TGA verificati' + (quando ? ' il ' + quando : ''));
  const url = (/https?:\/\/[^\s"<>]+/.exec(TGA.fonte || '') || [])[0];
  if (url) { const a = el('a', '', 'fonte'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.append(' · ', a); }
  else if (TGA.fonte) p.append(' · ' + TGA.fonte);
  box.appendChild(p);
}

/* ------------------------------------------------------------------ schede dei candidati */
function sigla(nome) {
  const p = nome.replace(/'[^']*'(?=\s)/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (p.length > 1 ? p.slice(0, 3).map(x => x[0]).join('') : (p[0] || '?').slice(0, 2)).toUpperCase();
}
function foto(nome) {
  const f = el('span', 'foto'), d = IMG[nome];
  const riquadro = () => { f.classList.add('sigla'); f.textContent = sigla(nome); };
  if (d && d.img) {
    const i = el('img'); i.alt = ''; i.decoding = 'async'; i.onerror = () => { const c = f.closest('.scheda'); i.remove(); riquadro(); if (c) c.querySelector('.credito')?.remove(); };
    i.src = d.img; f.appendChild(i);
  } else riquadro();
  return f;
}
function credito(nome) {                              // didascalia ai piedi della foto; fuori dal pulsante: il clic apre la fonte, non sceglie
  const d = IMG[nome]; if (!d || !d.img || !d.fonte) return null;
  const link = /^https?:\/\//.test(d.fonteUrl || ''), c = el(link ? 'a' : 'span', 'credito');
  c.appendChild(el('span', '', d.fonte)); c.title = d.fonte;
  if (link) { c.href = d.fonteUrl; c.target = '_blank'; c.rel = 'noopener noreferrer'; c.setAttribute('aria-label', `${d.fonte}, fonte della foto di ${nome} (nuova scheda)`); }
  return c;
}

/* ------------------------------------------------------------------ schermate */
let tAvanti = 0, apertaDa = 0;
function ferma() { clearTimeout(tAvanti); tAvanti = 0; }
function disegnaCat() {
  const i = S.i, c = CAT[i];
  $('#conta').textContent = `CATEGORIA ${due(i + 1)} / ${N}`;
  $('#nomecat').textContent = c.nome;
  $('#avanzamento').setAttribute('aria-valuenow', i + 1);
  $('#avanzamento i').style.width = ((i + 1) / N * 100) + '%';
  const ul = $('#schede'); ul.textContent = '';
  c.cand.forEach(([nome, sotto], j) => {
    const li = el('li', 'scheda'), b = el('button', 'scelta'); b.type = 'button'; b.dataset.n = j + 1;
    const t = el('span', 'testi'); t.appendChild(el('span', 'nome', nome)); if (sotto) t.appendChild(el('span', 'sub', sotto));
    b.append(foto(nome), t);
    li.append(b, el('span', 'tua', 'LA TUA SCELTA'));
    const cr = credito(nome); if (cr) li.appendChild(cr);
    ul.appendChild(li);
  });
  apertaDa = Date.now();
  segna();
}
function segna() {
  const j = S.scelte[S.i];
  document.querySelectorAll('.scheda').forEach((li, k) => {
    li.classList.toggle('scelto', j === k + 1);
    li.firstChild.setAttribute('aria-pressed', j === k + 1);
  });
  $('#avanti').disabled = !j;
  $('#avanti').textContent = S.i === N - 1 ? 'RISULTATI' : 'AVANTI';
}
function scegli(n) {
  if (S.fase !== 'cat' || !(n >= 1 && n <= CAT[S.i].cand.length)) return;
  ferma(); S.scelte[S.i] = n; salva(); segna();
}
function mostra(fuoco) {
  ferma();
  for (const f of ['intro', 'cat', 'fine']) $('#' + f).hidden = S.fase !== f;
  if (S.fase === 'cat') disegnaCat();
  else if (S.fase === 'fine') { registra(); disegnaFine(); }
  else $('#inizia').textContent = S.scelte.some(Boolean) ? 'CONTINUA A VOTARE' : 'INIZIA A VOTARE';
  scrollTo(0, 0);
  if (fuoco) { const h = S.fase === 'cat' ? $('#nomecat') : S.fase === 'fine' ? $('#punteggio') : $('#inizia'); h.focus({ preventScroll: true }); }
}
function vai(i) { S.fase = 'cat'; S.i = i; salva(); mostra(true); }
function avanti() {
  if (S.fase !== 'cat') return;
  if (S.i < N - 1) return vai(S.i + 1);
  S.fase = 'fine'; salva(); mostra(true); caricaStatistiche();
}
function indietro() { if (S.i > 0) return vai(S.i - 1); S.fase = 'intro'; salva(); mostra(true); }

function quanti(n) { return n + (n === 1 ? ' VOTO' : ' VOTI'); }
function composizione(l, j) {                         // «6 VOTI · CHAT 5 + MARCO»
  const m = l.marco === j + 1, parti = [];
  if (l.chat[j]) parti.push('CHAT ' + l.chat[j]);
  if (m) parti.push('MARCO');
  return quanti(l.tot[j]) + ' · ' + parti.join(' + ');
}
function voce(i, pub, aperta) {
  const c = CAT[i], l = live[i], mio = S.scelte[i] ? S.scelte[i] - 1 : null;
  const esito = l.vince == null || mio == null ? '' : mio === l.vince ? 'si' : 'no';
  const d = el('details', 'voce ' + esito); d.dataset.i = i; d.open = aperta;
  const s = el('summary'), cosa = el('span', 'cosa');
  cosa.append(el('b', 'cat', c.nome), el('span', 'tu', 'TU: ' + (mio == null ? 'SALTATA' : c.cand[mio][0])));
  if (l.vince != null) cosa.append(el('span', 'live', 'LIVE: ' + c.cand[l.vince][0]), el('span', 'conto', composizione(l, l.vince)));
  else if (l.max) cosa.append(el('span', 'live', 'IN LIVE PAREGGIO'), el('span', 'conto', l.top.map(j => c.cand[j][0]).join(' / ') + ' · ' + quanti(l.max) + ' A TESTA'));
  else cosa.append(el('span', 'live', 'IN LIVE NESSUN VOTO'));
  const lato = el('span', 'lato'), segno = el('span', 'segno', esito === 'si' ? '✓' : esito === 'no' ? '✗' : '–');
  segno.setAttribute('role', 'img'); segno.setAttribute('aria-label', esito === 'si' ? 'come la live' : esito === 'no' ? 'diversa dalla live' : 'nessun confronto');
  const freccia = el('span', 'freccia', '▼'); freccia.setAttribute('aria-hidden', 'true');
  lato.append(segno, freccia);
  s.append(el('span', 'n', due(i + 1)), cosa, lato);

  const righe = c.cand.map((x, j) => ({ j, nome: x[0], l: l.tot[j], p: pub[i][j], t: l.tot[j] + pub[i][j] }))
    .sort((a, b) => b.t - a.t || b.l - a.l || a.j - b.j);
  const tot = righe.reduce((a, r) => a + r.t, 0), max = righe[0].t;
  const uff = ufficiale[i], primi = righe.filter(r => max && r.t === max).map(r => r.nome);
  if (uff != null) cosa.append(premio('tga', 'TGA: ' + c.cand[uff][0], true));
  if (primi.length) cosa.append(premio('ejoy', primi.join(' / ')));
  if (l.marco) cosa.append(premio('marco', 'MARCO: ' + c.cand[l.marco - 1][0], true));
  const ol = el('ol', 'classifica'); ol.setAttribute('aria-label', 'Classifica ' + c.nome);
  righe.forEach((r, pos) => {
    const pc = tot ? Math.round(r.t * 100 / tot) : 0;
    const li = el('li', max && r.t === max ? 'primo' : '');
    const r1 = el('div', 'riga1'); r1.append(el('span', 'chi', (pos + 1) + '. ' + r.nome), el('span', 'pc', pc + '%'));
    const barra = el('div', 'barra'), f = el('i'); f.style.width = pc + '%'; barra.appendChild(f);
    const r2 = el('div', 'riga2'); r2.appendChild(el('span', '', `${quanti(r.t)} (LIVE ${r.l} + PUBBLICO ${r.p})`));
    if (mio === r.j) r2.appendChild(el('span', 'tag', 'TU'));
    const med = el('div', 'medaglie');
    if (uff === r.j) med.appendChild(medaglia('tga'));
    if (max && r.t === max) med.appendChild(medaglia('ejoy'));
    if (l.marco === r.j + 1) med.appendChild(medaglia('marco'));
    li.append(r1, ...(med.childElementCount ? [med] : []), barra, r2); ol.appendChild(li);
  });
  d.append(s, ol);
  const nota = TGA && TGA.note && TGA.note[i + 1];
  if (nota) d.appendChild(el('p', 'nota-tga', 'TGA: ' + nota));
  return d;
}
function disegnaFine() {
  const pub = conti(), box = $('#voci');
  const aperte = new Set([...box.querySelectorAll('details[open]')].map(d => +d.dataset.i));
  const primaVolta = !box.childElementCount;
  box.textContent = '';
  CAT.forEach((c, i) => box.appendChild(voce(i, pub, primaVolta ? i === 0 : aperte.has(i))));
  $('#x').textContent = live.filter((l, i) => l.vince != null && S.scelte[i] === l.vince + 1).length;
  $('#y').textContent = live.filter(l => l.vince != null).length;
  const miei = ufficiale.map((u, i) => u != null && S.scelte[i] ? (S.scelte[i] === u + 1 ? 1 : 0) : null).filter(v => v != null);
  $('#come-tga').hidden = !TGA;
  $('#come-tga').textContent = `COME I TGA UFFICIALI: ${miei.reduce((a, b) => a + b, 0)} SU ${miei.length}`;
  legenda();
  const nPub = pub.reduce((a, r) => a + r.reduce((b, n) => b + n, 0), 0);
  $('#totali').textContent = `VOTI CONTATI: LIVE ${VOTI_LIVE} + PUBBLICO ${nPub}`;
}

/* ------------------------------------------------------------------ comandi */
$('#inizia').onclick = () => vai(S.i);
$('#schede').addEventListener('click', e => {
  const b = e.target.closest('.scelta'); if (!b) return;
  if (e.detail > 0 && Date.now() - apertaDa < 300) return;   // doppio tocco: non vota la categoria appena comparsa
  scegli(+b.dataset.n); tAvanti = setTimeout(avanti, 700);
});
$('#indietro').onclick = indietro;
$('#salta').onclick = () => { S.scelte[S.i] = null; salva(); avanti(); };
$('#avanti').onclick = avanti;
$('#rigioca').onclick = () => { S = nuova(); salva(); $('#voci').textContent = ''; etichettaTutte(false); mostra(true); };
function etichettaTutte(on) { $('#tutte').textContent = on ? 'CHIUDI TUTTE' : 'APRI TUTTE'; $('#tutte').setAttribute('aria-pressed', on); }
$('#tutte').onclick = () => {
  const on = $('#tutte').getAttribute('aria-pressed') !== 'true';
  document.querySelectorAll('.voce').forEach(d => { d.open = on; }); etichettaTutte(on);
};
addEventListener('keydown', e => {
  if (S.fase !== 'cat' || e.ctrlKey || e.metaKey || e.altKey) return;
  const n = CAT[S.i].cand.length, ora = S.scelte[S.i];
  const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (passo) {                                        // le frecce spostano la scelta, senza andare avanti
    e.preventDefault();
    const k = ora ? (ora - 1 + passo + n) % n + 1 : passo > 0 ? 1 : n;
    scegli(k); document.querySelector(`.scelta[data-n="${k}"]`).focus();
  } else if (/^[1-9]$/.test(e.key) && +e.key <= n) {
    if (e.repeat) return;
    scegli(+e.key); tAvanti = setTimeout(avanti, 700);
  } else if (e.key === 'Enter') {
    const b = e.target.closest && e.target.closest('button, a');
    if (b && !(b.classList.contains('scelta') && +b.dataset.n === ora)) return;   // gli altri pulsanti e link fanno il loro
    e.preventDefault();
    if (ora && !e.repeat) avanti();
  }
});

/* ------------------------------------------------------------------ sfondo: quadretti sulla griglia */
(() => {
  let s = 20260410; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  let h = '';
  for (let k = 0; k < 28; k++) {
    const g = [12, 18, 24, 36][Math.floor(rnd() * 4)], tipo = ['pieno', 'vuoto', 'scuro', 'scuro'][Math.floor(rnd() * 4)];
    h += `<i class="${tipo}" style="left:${(rnd() * 96).toFixed(1)}%;top:${(rnd() * 96).toFixed(1)}%;width:${g}px;height:${g}px;animation-delay:-${(rnd() * 6).toFixed(2)}s;animation-duration:${(4 + rnd() * 5).toFixed(1)}s"></i>`;
  }
  $('#quadri').innerHTML = h;
})();

parti(400);                                           // quello rimasto in coda da prima
caricaStatistiche();
mostra(false);
})();
