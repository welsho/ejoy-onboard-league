// E-JoyFuFu · statistiche del pubblico.
// Chi gioca sul sito manda i suoi risultati ai contatori gratuiti di Abacus (una chiave per personaggio):
//   w-<id> sfide vinte · l-<id> sfide perse · c-<id> volte campione · partite = partite finite.
// Questo script legge tutti i contatori e scrive un JSON per torneo nella cartella indicata (default: ./statistiche).
// Lo lancia la GitHub Action "Statistiche E-JoyFuFu" ogni 15 minuti e lo pubblica nel ramo «statistiche»,
// da cui il gioco lo legge: https://raw.githubusercontent.com/welsho/ejoy-onboard-league/statistiche/<id>.json
//   node .github/statistiche/aggrega.mjs [cartella]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const RADICE = 'giochi/ejoyfufu';
const OUT = process.argv[2] || 'statistiche';
const API = 'https://abacus.jasoncameron.dev/get/';
const pausa = ms => new Promise(r => setTimeout(r, ms));

function leggiJs(file, nome) {
  const w = {};
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), { window: w });
  return w[nome];
}

async function leggi(ns, chiave) {
  for (let t = 0; t < 6; t++) {
    let r;
    try { r = await fetch(API + ns + '/' + chiave, { headers: { 'user-agent': 'ejoyfufu-statistiche' }, signal: AbortSignal.timeout(15000) }); }
    catch (e) { await pausa(3000); continue; }             // rete che salta: si riprova
    if (r.status === 404) return 0;                       // mai giocato: la chiave non esiste ancora
    if (r.status === 429) { await pausa(11000); continue; }
    if (!r.ok) { await pausa(2000); continue; }
    const j = await r.json();
    return Number.isFinite(j.value) ? j.value : 0;
  }
  throw new Error('contatore illeggibile: ' + ns + '/' + chiave);
}

const tornei = leggiJs(path.join(RADICE, 'elenco.js'), 'EJOYFUFU_PUBBLICI') || [];
fs.mkdirSync(OUT, { recursive: true });
let n = 0;
const conta = async (ns, k) => { if (++n % 25 === 0) await pausa(10500); else await pausa(150); return leggi(ns, k); };   // max 30 richieste ogni 10 s

// E-JOY Awards (giochi/ejoy-awards): v-<categoria>-<candidato> = voti del pubblico, partite = schede finite
const AW = 'giochi/ejoy-awards/dati.js';
if (fs.existsSync(AW)) {
  const cat = (leggiJs(AW, 'EJOY_TGA') || {}).categorie || [], ns = 'ejoyawards-pub-tga2026', aggiornato = new Date().toISOString();
  const partite = await conta(ns, 'partite'), v = [];
  for (let i = 0; i < cat.length; i++) { const r = []; for (let j = 0; j < cat[i].cand.length; j++) r.push(await conta(ns, `v-${i + 1}-${j + 1}`)); v.push(r); }
  fs.writeFileSync(path.join(OUT, 'ejoy-awards.json'), JSON.stringify({ torneo: 'ejoy-awards', aggiornato, partite, v }) + '\n');
  console.log(`ejoy-awards: ${partite} schede, ${v.flat().reduce((a, x) => a + x, 0)} voti del pubblico`);
}

for (const t of tornei) {
  const D = (leggiJs(path.join(RADICE, 'tornei', t.id, 'dati.js'), 'EJOYFUFU') || {})[t.id];
  if (!D) continue;
  const ns = 'ejoyfufu-pub-' + t.id, aggiornato = new Date().toISOString(), p = {};
  const partite = await conta(ns, 'partite');
  for (const c of D.concorrenti || []) p[c.id] = { w: await conta(ns, 'w-' + c.id), l: await conta(ns, 'l-' + c.id), c: await conta(ns, 'c-' + c.id) };
  const dati = { torneo: t.id, aggiornato, partite, p };
  fs.writeFileSync(path.join(OUT, t.id + '.json'), JSON.stringify(dati) + '\n');
  console.log(`${t.id}: ${partite} partite, ${Object.values(p).reduce((a, x) => a + x.w, 0)} sfide registrate`);
}
