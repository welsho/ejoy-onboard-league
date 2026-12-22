/* E-JOYFUFU · MIGLIOR PERSONAGGIO DEL 2026 · i 32 della lista «Miglior personaggio del 2026 - I 32» (versione del 22/12).
   L'ordine è quello della lista (media dei voti): i primi 8 sono teste di serie e non si incontrano subito.
   Immagini: tornei/personaggi2026/img/<id>.webp (oppure .png o .jpg), artwork ufficiali. Senza immagine compaiono le iniziali.
   Come si compila ogni campo: vedi tornei/esempio/dati.js. */
window.EJOYFUFU = window.EJOYFUFU || {};
window.EJOYFUFU["personaggi2026"] = {
  titolo: "MIGLIOR PERSONAGGIO DEL 2026",
  titolo2: "",
  sottotitolo: "32 PERSONAGGI. NE RESTA UNO SOLO.",
  plurale: "PERSONAGGI",
  etichettaCampione: "PERSONAGGIO DEL 2026",
  etichettaCampionePubblico: "IL TUO PERSONAGGIO DEL 2026",   // la scritta sul vincitore nella copia pubblica (sito di E-JOY)
  canaleLive: "marcomarzoccatwitch",
  durata: 20, durataSemifinale: 30, durataFinale: 60, coda: 6, autoAvanti: 0, autoVoto: true, teste: 8, suoni: true,
  decide: "regia",
  ospiti: ["MARCO", "DAGNE", "CARMEN", "FIDECH", "LULU", "POWERGIRL"],   // il loro tag compare solo dopo che hanno votato
  copertina: ["jackpepper", "lucia", "link"],
  concorrenti: [
    { id: "jackpepper",  nome: "JACK PEPPER",       corto: "JACK PEPPER",  riga: "MOUSE: P.I. FOR HIRE",          battuta: "TOPO DETECTIVE ANNI '30", fit: "copri", fuoco: "38% 35%", fonte: "© Fumi Games · via Xbox", fonteUrl: "https://www.xbox.com/en-US/games/store/x/9P7522HWD0NH" },
    { id: "lucia",       nome: "LUCIA CAMINOS",     corto: "LUCIA",        riga: "GRAND THEFT AUTO VI",           battuta: "IL VOLTO DELL'ANNO", fit: "copri", fuoco: "42% 35%", fonte: "© Rockstar Games · via Rockstar", fonteUrl: "https://www.rockstargames.com/VI/media" },
    { id: "hughdiana",   nome: "HUGH E DIANA",      corto: "HUGH/DIANA",   riga: "PRAGMATA",                      battuta: "LA TUTA E L'ANDROIDE", fit: "copri", fonte: "© Capcom · via Gematsu", fonteUrl: "https://www.gematsu.com/gallery/pragmata" },
    { id: "ghostrider",  nome: "GHOST RIDER",       corto: "GHOST RIDER",  riga: "MARVEL TOKON",                  battuta: "TESCHIO IN FIAMME E CATENE", fit: "copri", fuoco: "47% 35%", fonte: "© Marvel · via PlayStation", fonteUrl: "https://www.playstation.com/en-us/games/marvel-tokon-fighting-souls/" },
    { id: "link",        nome: "LINK",              corto: "LINK",         riga: "ZELDA: OCARINA OF TIME",        battuta: "IL NUOVO LOOK È GIÀ MEME", fit: "copri", fuoco: "35% 30%", fonte: "© Nintendo · via nintendo.com", fonteUrl: "https://www.nintendo.com/en-gb/Games/Nintendo-Switch-2-games/The-Legend-of-Zelda-Ocarina-of-Time-3115664.html" },
    { id: "mina",        nome: "MINA",              corto: "MINA",         riga: "MINA THE HOLLOWER",             battuta: "TOPOLINA CON LA FRUSTA", fit: "copri", fonte: "© Yacht Club Games · via Steam", fonteUrl: "https://store.steampowered.com/app/1875580/" },
    { id: "triotriglio", nome: "TRIO TRIGLIO",      corto: "TRIGLIO",      riga: "SPLATOON RAIDERS",              battuta: "PINNUCCIA, MORENA, MANTALEO", fit: "copri", fonte: "© Nintendo · via Splatoon Wiki", fonteUrl: "https://splatoonwiki.org/wiki/Splatoon_Raiders" },
    { id: "sheik",       nome: "ZELDA / SHEIK",     corto: "SHEIK",        riga: "ZELDA: OCARINA OF TIME",        battuta: "IL NUOVO SHEIK FA DISCUTERE", fonte: "© Nintendo · via nintendo.com", fonteUrl: "https://www.nintendo.com/jp/games/switch2/aa9ja/hyrule/index.html" },
    { id: "logan",       nome: "LOGAN",             corto: "LOGAN",        riga: "MARVEL'S WOLVERINE",            battuta: "ARTIGLI FUORI", fit: "copri", fuoco: "50% 30%", fonte: "© Marvel/Sony · via Gematsu", fonteUrl: "https://www.gematsu.com/gallery/marvels-wolverine" },
    { id: "yoshi",       nome: "YOSHI",             corto: "YOSHI",        riga: "YOSHI AND THE MYSTERIOUS BOOK", battuta: "UN MONDO IN STOP-MOTION", fonte: "© Nintendo · via Mario Wiki", fonteUrl: "https://www.mariowiki.com/Yoshi_and_the_Mysterious_Book" },
    { id: "soul",        nome: "SOUL",              corto: "SOUL",         riga: "PHANTOM BLADE ZERO",            battuta: "ASSASSINO IN NERO", fit: "copri", fonte: "© S-GAME · via Gematsu", fonteUrl: "https://www.gematsu.com/gallery/phantom-blade-zero" },
    { id: "reanimal",    nome: "RAGAZZO E RAGAZZA", corto: "REANIMAL",     riga: "REANIMAL",                      battuta: "MASCHERA DA CONIGLIO", fit: "copri", fonte: "© THQ Nordic · via Steam", fonteUrl: "https://store.steampowered.com/app/2129530/" },
    { id: "masterchief", nome: "MASTER CHIEF",      corto: "CHIEF",        riga: "HALO: CAMPAIGN EVOLVED",        battuta: "CASCO E VISIERA", fit: "copri", fonte: "© Microsoft · via Steam", fonteUrl: "https://store.steampowered.com/app/2806050/" },
    { id: "rose",        nome: "ROSE BELMONT",      corto: "ROSE",         riga: "CASTLEVANIA: BELMONT'S CURSE",  battuta: "IL BRACCIO MALEDETTO", fit: "copri", fonte: "© Konami · via Steam", fonteUrl: "https://store.steampowered.com/app/4231820/" },
    { id: "leon",        nome: "LEON S. KENNEDY",   corto: "LEON",         riga: "RESIDENT EVIL REQUIEM",         battuta: "INVECCHIATO CON CLASSE", fit: "copri", fuoco: "15% 30%", fonte: "© Capcom · via Gematsu", fonteUrl: "https://www.gematsu.com/gallery/resident-evil-requiem" },
    { id: "makiomura",   nome: "MAKI E OMURA",      corto: "MAKI/OMURA",   riga: "ORBITALS",                      battuta: "ANIME ANNI '80", fit: "copri", fonte: "© Kepler Interactive · via Gematsu", fonteUrl: "https://www.gematsu.com/gallery/orbitals" },
    { id: "fox",         nome: "FOX MCCLOUD",       corto: "FOX MCCLOUD",  riga: "STAR FOX",                      battuta: "LA VOLPE PILOTA", fonte: "© Nintendo · via nintendo.com", fonteUrl: "https://www.nintendo.com/us/store/products/star-fox-switch-2/" },
    { id: "emmakoo",     nome: "EMMA E KOO",        corto: "EMMA E KOO",   riga: "BEAST OF REINCARNATION",        battuta: "CAPELLI DI LIANE E UN LUPO", fit: "copri", fuoco: "35% 25%", fonte: "© Game Freak · via Gematsu", fonteUrl: "https://www.gematsu.com/gallery/beast-of-reincarnation/august-3-2026" },
    { id: "grace",       nome: "GRACE ASHCROFT",    corto: "GRACE",        riga: "RESIDENT EVIL REQUIEM",         battuta: "COSPLAY PRONTO IN UN ATTIMO", fit: "copri", fuoco: "90% 30%", fonte: "© Capcom · via Gematsu", fonteUrl: "https://www.gematsu.com/gallery/resident-evil-requiem" },
    { id: "musashi",     nome: "MIYAMOTO MUSASHI",  corto: "MUSASHI",      riga: "ONIMUSHA: WAY OF THE SWORD",    battuta: "IL VOLTO DI TOSHIRO MIFUNE", fit: "copri", fonte: "© Capcom · via Steam", fonteUrl: "https://store.steampowered.com/app/2638890/" },
    { id: "kenway",      nome: "EDWARD KENWAY",     corto: "KENWAY",       riga: "AC: BLACK FLAG RESYNCED",       battuta: "PIRATA INCAPPUCCIATO", fit: "copri", fuoco: "50% 30%", fonte: "© Ubisoft · via Steam", fonteUrl: "https://store.steampowered.com/app/3751950/" },
    { id: "coen",        nome: "COEN",              corto: "COEN",         riga: "THE BLOOD OF DAWNWALKER",       battuta: "VAMPIRO SOLO DI NOTTE", fit: "copri", fonte: "© Rebel Wolves · via Steam", fonteUrl: "https://store.steampowered.com/app/3751260/" },
    { id: "mio",         nome: "MIO",               corto: "MIO",          riga: "MIO: MEMORIES IN ORBIT",        battuta: "ROBOT MINUTO E DELICATO", fit: "copri", fonte: "© Douze Dixièmes · via Steam", fonteUrl: "https://store.steampowered.com/app/1672810/" },
    { id: "stacey",      nome: "STACEY ROCKFORD",   corto: "STACEY",       riga: "MIXTAPE",                       battuta: "ADOLESCENTE ANNI '90", fit: "copri", fuoco: "64% 30%", fonte: "© Annapurna · via Annapurna", fonteUrl: "https://annapurnainteractive.com/en/games/mixtape" },
    { id: "jason",       nome: "JASON DUVAL",       corto: "JASON",        riga: "GRAND THEFT AUTO VI",           battuta: "FORTE ACCANTO A LUCIA", fit: "copri", fuoco: "43% 20%", fonte: "© Rockstar Games · via Rockstar", fonteUrl: "https://www.rockstargames.com/VI/media" },
    { id: "dylan",       nome: "DYLAN FADEN",       corto: "DYLAN",        riga: "CONTROL RESONANT",              battuta: "L'ARMA CHE CAMBIA FORMA", fit: "copri", fuoco: "43% 30%", fonte: "© Remedy · via Xbox", fonteUrl: "https://www.xbox.com/en-US/games/store/x/9P092299FSGW" },
    { id: "bond",        nome: "JAMES BOND",        corto: "BOND",         riga: "007 FIRST LIGHT",               battuta: "LA CICATRICE DEI ROMANZI", fit: "copri", fuoco: "52% 35%", fonte: "© IO Interactive · via Steam", fonteUrl: "https://store.steampowered.com/app/3768760/" },
    { id: "arjun",       nome: "ARJUN DEVRAJ",      corto: "ARJUN",        riga: "SAROS",                         battuta: "MUTA CON L'ECLISSI", fit: "copri", fuoco: "53% 30%", fonte: "© Sony · via PlayStation", fonteUrl: "https://www.playstation.com/en-us/games/saros/" },
    { id: "marcusdom",   nome: "MARCUS E DOM",      corto: "MARCUS/DOM",   riga: "GEARS OF WAR: E-DAY",           battuta: "DUE ICONE RINGIOVANITE", fit: "copri", fuoco: "15% 30%", fonte: "© Microsoft · via Steam", fonteUrl: "https://store.steampowered.com/app/3010850/" },
    { id: "kliff",       nome: "KLIFF, DAMIANE E OONGKA", corto: "KLIFF E CO.", riga: "CRIMSON DESERT",           battuta: "MERCENARIO, SPADACCINA, ORCO", fit: "copri", fuoco: "48% 30%", fonte: "© Pearl Abyss · via Steam", fonteUrl: "https://store.steampowered.com/app/3321460/" },
    { id: "rem",         nome: "REM",               corto: "REM",          riga: "DEADLOCK",                      battuta: "IN PIGIAMA, CON LA CANDELA", fonte: "© Valve · via Deadlock Wiki", fonteUrl: "https://deadlock.wiki/Rem" },
    { id: "venator",     nome: "VENATOR",           corto: "VENATOR",      riga: "DEADLOCK",                      battuta: "PRETE CON BALESTRA E PALETTI", fonte: "© Valve · via Deadlock Wiki", fonteUrl: "https://deadlock.wiki/Venator" },
  ],
};

/* FUORI LISTA dal 22/12 (tenuti da parte: per rimetterli basta riportare la riga tra i concorrenti e l'immagine da img/fuori_lista/ a img/)
    { id: "storm",       nome: "STORM",             corto: "STORM",        riga: "MARVEL TOKON",                  battuta: "CAPELLI BIANCHI E MANTELLO", fit: "copri", fuoco: "15% 30%" },
    { id: "kiryu",       nome: "KAZUMA KIRYU",      corto: "KIRYU",        riga: "YAKUZA KIWAMI 3 & DARK TIES",   battuta: "CAMICIA HAWAIANA A OKINAWA", fit: "copri", fuoco: "50% 30%" },
    { id: "miomayu",     nome: "MIO E MAYU",        corto: "MIO E MAYU",   riga: "FATAL FRAME II REMAKE",         battuta: "GEMELLE ALLO SPECCHIO", fit: "copri" },
    { id: "romeo",       nome: "ROMEO STARGAZER",   corto: "ROMEO",        riga: "ROMEO IS A DEAD MAN",           battuta: "MEZZO MORTO, TUTTO SUDA51", fit: "copri", fuoco: "80% 30%" },
    { id: "chloe",       nome: "CHLOE PRICE",       corto: "CHLOE",        riga: "LIFE IS STRANGE: REUNION",      battuta: "IL REDESIGN CHE HA DIVISO", fit: "copri" },
    { id: "batmanlego",  nome: "BATMAN LEGO",       corto: "BATMAN LEGO",  riga: "LEGO BATMAN",                   battuta: "PARODIA A MATTONCINI", fit: "copri" },
    { id: "sophia",      nome: "SOPHIA",            corto: "SOPHIA",       riga: "A PLAGUE TALE LEGACY",          battuta: "AVVENTURIERA D'ALTRI TEMPI", fit: "copri", fuoco: "85% 30%" },
*/
