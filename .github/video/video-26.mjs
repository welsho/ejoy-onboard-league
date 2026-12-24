// Cerca sul canale YouTube E-JOY il video uscito il 26/12/2026 alle 11:00
// e lo scrive in video/config.js (pagine.personaggi.video).
// Uso: node video-26.mjs [--prova]
//   --prova  non controlla l'orario: prende l'ultimo video lungo e non salva nulla.
// Esce con codice 0 e scrive TROVATO=<id> in $GITHUB_ENV quando trova il video.
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';

const CANALE = 'UClPQMbcFjM_kLQhOoj6XOeg';
const DOPO = Date.parse('2026-12-26T09:30:00Z'); // 10:30 ora italiana
const FILE = 'video/config.js';
const prova = process.argv.includes('--prova');

async function scarica(url) {
  for (let i = 1; i <= 4; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (r.ok) return await r.text();
      console.log(`Tentativo ${i}: HTTP ${r.status}`);
    } catch (e) {
      console.log(`Tentativo ${i}: ${e.message}`);
    }
    await new Promise((ok) => setTimeout(ok, 3000 * i));
  }
  throw new Error('Feed YouTube non raggiungibile');
}

const xml = await scarica(`https://www.youtube.com/feeds/videos.xml?channel_id=${CANALE}`);
const video = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
  id: (e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1],
  titolo: (e.match(/<title>([^<]*)<\/title>/) || [])[1] || '',
  link: (e.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] || '',
  uscito: Date.parse((e.match(/<published>([^<]+)<\/published>/) || [])[1])
})).filter((v) => v.id && /^[\w-]{11}$/.test(v.id) && !v.link.includes('/shorts/'));

console.log('Video lunghi nel feed:');
for (const v of video) console.log(`  ${new Date(v.uscito).toISOString()}  ${v.id}  ${v.titolo}`);

// Una Première può comparire nel feed con la data di creazione: accetto anche
// un titolo sui personaggi uscito dopo il 24/12 pomeriggio, e lo preferisco.
const DAL24 = Date.parse('2026-12-24T14:00:00Z');
const sulTema = (v) => /personagg/i.test(v.titolo);
const candidati = prova
  ? video.sort((a, b) => b.uscito - a.uscito).slice(0, 1)
  : video.filter((v) => v.uscito >= DOPO || (sulTema(v) && v.uscito >= DAL24))
      .sort((a, b) => (sulTema(b) - sulTema(a)) || (a.uscito - b.uscito));
const scelto = candidati[0];
if (!scelto) { console.log('Il video del 26 dicembre non è ancora uscito.'); process.exit(0); }
console.log(`Scelto: ${scelto.id} · ${scelto.titolo}`);

const prima = readFileSync(FILE, 'utf8');
const dopo = prima.replace(/(personaggi:\s*\{\s*video:\s*)'[^']*'/, `$1'${scelto.id}'`);
if (dopo === prima) {
  if (prima.includes(`'${scelto.id}'`)) { console.log('Già inserito.'); process.exit(0); }
  throw new Error(`Non trovo "personaggi: { video: '' }" in ${FILE}`);
}
if (prova) { console.log('Prova: config.js non modificato.'); process.exit(0); }
writeFileSync(FILE, dopo);
if (process.env.GITHUB_ENV) appendFileSync(process.env.GITHUB_ENV, `TROVATO=${scelto.id}\n`);
