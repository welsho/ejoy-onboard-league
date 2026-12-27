// =====================================================================
// E-JOY onBoard League · DATI
// Dopo ogni live: aggiungi la live in LIVE e i round in ROUND.
// ordine = ordine di arrivo della partita su Board Game Arena.
// 'MARCO' = Marco Marzocca.
// =====================================================================

window.LEAGUE = {
  lega: 'Lega 1',
  periodo: 'dal 13/12/2026 al 10/01/2027',

  staff: { Welshirvine: 'Dagnè' },

  giochi: {
    'FLIP 7: WITH A VENGEANCE': { bga: 'https://boardgamearena.com/gamepanel?game=flipsevenwithavengeance', cover: 'assets/flip-7.png' },
    'FANTASY TILES': { bga: 'https://boardgamearena.com/gamepanel?game=fantasytiles', cover: 'assets/fantasy-tiles.png' }
  },

  live: [
    { data: '13/12/2026', giorno: 'Domenica', vod: 'https://www.twitch.tv/videos/2957778550', yt: 'https://youtu.be/M0WG2tm3o6w' },
    { data: '19/12/2026', giorno: 'Sabato', vod: 'https://www.twitch.tv/marcomarzoccatwitch/schedule?vodID=2962896206', yt: 'https://youtu.be/sF9SWJWHSi0' },
    { data: '20/12/2026', giorno: 'Domenica', vod: 'https://www.twitch.tv/marcomarzoccatwitch/schedule?vodID=2963851600', yt: 'https://youtu.be/EQVxEyi1qdk' },
    { data: '27/12/2026', giorno: 'Domenica', vod: 'https://www.twitch.tv/videos/2970367319' }
  ],

  round: [
    { live: 0, gioco: 'FLIP 7: WITH A VENGEANCE', ordine: ['vioda93', 'carmencaterina', 'MARCO', 'ZannaBianca900', 'Welshirvine', 'Lu-lucifer'] },
    { live: 0, gioco: 'FLIP 7: WITH A VENGEANCE', ordine: ['Lu-lucifer', 'ZannaBianca900', 'Welshirvine', 'carmencaterina', 'MARCO', 'vioda93'] },
    { live: 1, gioco: 'FANTASY TILES', ordine: ['MARCO', 'Welshirvine', 'carmencaterina'] },
    { live: 1, gioco: 'FANTASY TILES', ordine: ['MARCO', 'carmencaterina', 'Welshirvine', 'pertino'] },
    { live: 1, gioco: 'FANTASY TILES', ordine: ['Welshirvine', 'carmencaterina', 'MARCO', 'ZannaBianca900'] },
    { live: 2, gioco: 'FANTASY TILES', ordine: ['MARCO', 'Welshirvine', 'ZannaBianca900'] },
    { live: 3, gioco: 'FANTASY TILES', ordine: ['ZannaBianca900', 'MARCO', 'Welshirvine', 'Lu-lucifer'] },
    { live: 3, gioco: 'FANTASY TILES', ordine: ['MARCO', 'Welshirvine', 'ZannaBianca900', 'Lu-lucifer'] },
    { live: 3, gioco: 'FLIP 7: WITH A VENGEANCE', ordine: ['Lu-lucifer', 'ZannaBianca900', 'Welshirvine', 'vioda93', 'powergirl_sushi', 'MARCO'] }
  ],

  leghe: [
    { nome: 'Lega 1', date: '13/12 – 10/01' },
    { nome: 'Lega 2', date: '17/01 – 07/02' },
    { nome: 'Lega 3', date: '14/02 – 07/03' },
    { nome: 'Lega 4', date: '14/03 – 04/04' }
  ],

  link: {
    bgaSignup: 'https://boardgamearena.com/?sp=1mtcdm',
    bgaGroup: 'https://boardgamearena.com/group?id=19827093',
    discord: 'https://discord.gg/k7FdRwFsga',
    twitch: 'https://www.twitch.tv/marcomarzoccatwitch',
    twitchSchedule: 'https://www.twitch.tv/marcomarzoccatwitch/schedule',
    youtube: 'https://www.youtube.com/@e-joymarcomarzocca',
    instagram: 'https://www.instagram.com/marcomarzocca/',
    tiktok: 'https://www.tiktok.com/@marcomarzoccaofficial',
    facebook: 'https://www.facebook.com/marcomarzocca/',
    asmodee: 'https://www.instagram.com/asmodee_it/',
    asmodeeSito: 'https://www.asmodee.it/'
  }
};
