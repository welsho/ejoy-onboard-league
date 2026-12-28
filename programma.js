// =====================================================================
// E-JOY · PROGRAMMA DELLA SETTIMANA
// Ogni settimana: cambia "settimana" e la lista "giorni".
// I giorni passati diventano grigi con la spunta e quello di oggi
// viene evidenziato da solo (ora italiana).
//
// Ogni evento: ora, titolo, con (ospiti o sottotitolo, testo libero),
//   ospite: { nome, foto, link }  -> riquadro con la foto dell'ospite
//   league: true                  -> collegamento alla E-JOY onBoard League
//   tipo: 'viaggio' | 'pausa'     -> giornate senza live
//   stile: 'fine' | 'festa'       -> colori di Capodanno (notte e oro / oro)
//   nota: '...'                   -> scritta a destra quando non c'e' l'orario
// =====================================================================

window.PROGRAMMA = {
  settimana: '28 dicembre – 3 gennaio',

  giorni: [
    { data: '2026-12-28', eventi: [
      { ora: '20:00', titolo: 'E-JOY Talk', con: 'con AlexPTech e LuLucifer' }
    ] },
    { data: '2026-12-29', eventi: [
      { ora: '18:00', titolo: 'Giorno Prima Prima', con: 'It Takes Two con GamerSenzaMani' }
    ] },
    { data: '2026-12-30', eventi: [
      { ora: '18:00', titolo: '????' }
    ] },
    { data: '2026-12-31', eventi: [
      { tipo: 'pausa', stile: 'fine', titolo: 'Buona Fine', con: 'Pausa: niente live' }
    ] },
    { data: '2027-01-01', eventi: [
      { stile: 'festa', titolo: 'Buon Anno! Iniziamo insieme?', nota: 'AUGURI!' }
    ] },
    { data: '2027-01-02', eventi: [
      { ora: '12:00', titolo: 'I Giochi della Nicchia', con: 'con Fidech' }
    ] },
    { data: '2027-01-03', eventi: [
      { ora: '18:00', titolo: 'E-JOY onBoard League', con: 'in collab con Asmodee Italia #ADV', league: true }
    ] }
  ]
};
