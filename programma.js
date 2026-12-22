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
// =====================================================================

window.PROGRAMMA = {
  settimana: '21 – 27 dicembre',

  giorni: [
    { data: '2026-12-21', eventi: [
      { tipo: 'viaggio', titolo: 'Sono in volo', con: 'Rientro dagli USA · modalità aereo' }
    ] },
    { data: '2026-12-22', eventi: [
      { ora: '12:00', titolo: 'E-JOY Talk', con: 'con AlexPTech' }
    ] },
    { data: '2026-12-23', eventi: [
      { ora: '19:00', titolo: 'UWUFUFU', con: 'con Lu, Fidech, PowerGirlsSushi e il condominio' },
      { ora: '20:00', titolo: 'Nerdvana', con: 'con Dada Meteo',
        ospite: { nome: 'Dada Meteo', foto: 'assets/ospite-nerdvana.jpg', link: 'https://www.instagram.com/dadameteo/' } }
    ] },
    { data: '2026-12-24', eventi: [
      { ora: '18:00', titolo: 'I Giochi della Nicchia', con: 'con Fidech' }
    ] },
    { data: '2026-12-25', eventi: [
      { tipo: 'pausa', titolo: 'Buon Natale', con: 'Pausa: niente live' }
    ] },
    { data: '2026-12-26', eventi: [
      { ora: '18:00', titolo: 'Giorno Dopo Dopo', con: 'Giochiamo insieme' }
    ] },
    { data: '2026-12-27', eventi: [
      { ora: '18:00', titolo: 'E-JOY onBoard League · Round 1', con: 'in collab con Asmodee Italia #ADV', league: true }
    ] }
  ]
};
