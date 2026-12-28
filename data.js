/* ============================================================
   DATI: esercizi + piano di 6 settimane (2 allenamenti/settimana)
   Fotogrammi in img/<id>_<n>.jpg  (estratti dal video "esercizi")
   ============================================================ */

const EX = {
  /* ---------- MOBILITA' LOWER (riscaldamento) ---------- */
  calci: {
    name: "Calci frontali a gamba tesa", alt: "Leg swing frontale", frames: 3, secs: 30,
    how: "In piedi, una mano sul fianco. Porta la gamba tesa avanti e indietro come un pendolo, controllando il movimento. Busto stabile, addome attivo.",
    tips: ["Cambia gamba a metà tempo", "Ampiezza progressiva, senza strappi"]
  },
  gatto: {
    name: "Gatto-cammello", alt: "Cat-cow a quattro zampe", frames: 2, secs: 30,
    how: "A quattro zampe, mani sotto le spalle e ginocchia sotto le anche. Inarca la schiena verso l'alto (gatto), poi scendi con il bacino e alza lo sguardo (cammello).",
    tips: ["Muovi tutta la colonna, vertebra dopo vertebra", "Respira con il movimento"]
  },
  seduta: {
    name: "Rotazione bacino da seduta", alt: "90/90 hip switch", frames: 3, secs: 30,
    how: "Siediti a terra con le ginocchia piegate. Lascia cadere entrambe le ginocchia da un lato e poi dall'altro, ruotando il bacino e restando con il busto alto.",
    tips: ["Mani d'appoggio dietro, schiena lunga", "Mantieni i piedi a contatto con il suolo"]
  },
  squat: {
    name: "Squat profondo con mani giunte", alt: "Prying squat / Cossack squat", frames: 3, secs: 30,
    how: "Gambe larghe, scendi in uno squat profondo con le mani giunte davanti al petto e i gomiti che spingono le ginocchia in fuori. Sposta il peso a destra e a sinistra.",
    tips: ["Talloni a terra", "Petto alto, ginocchia in linea con i piedi"]
  },
  affondo_basso: {
    name: "Affondo basso con rotazione", alt: "Low lunge con apertura del busto", frames: 2, secs: 30,
    how: "Da un affondo profondo con il ginocchio posteriore vicino al suolo, ruota il busto verso la gamba avanti aprendo il braccio. Torna al centro e cambia lato.",
    tips: ["Bacino basso e stabile", "Il movimento viene dal torace, non dalla zona lombare"]
  },
  crunch: {
    name: "Mini crunch supino", alt: "Abdominal curl-up", frames: 3, secs: 30,
    how: "Sdraiati sulla schiena con le ginocchia piegate e i piedi a terra. Scivola con le mani lungo le cosce sollevando appena testa e spalle, poi rilascia lentamente.",
    tips: ["Mento leggermente rientrato", "Lombare a contatto con il tappetino"]
  },

  /* ---------- MOBILITA' UPPER (riscaldamento) ---------- */
  spalle: {
    name: "Abbraccio con circonduzione dei gomiti", alt: "Shoulder circles con braccia incrociate", frames: 4, secs: 30,
    how: "In piedi di profilo, incrocia le braccia sul petto come in un abbraccio. Solleva i gomiti e ruota le spalle in modo ampio e controllato.",
    tips: ["Non alzare le spalle verso le orecchie", "Cambia verso di rotazione a metà tempo"]
  },
  braccia: {
    name: "Rotazione delle braccia in piedi", alt: "Arm sweeps / circonduzioni", secs: 30,
    how: "In piedi, parti con le braccia incrociate al petto. Porta un braccio in alto e in fuori con un ampio movimento circolare, poi l'altro, aprendo il petto e ruotando leggermente il busto.",
    tips: ["Movimento ampio e fluido", "Segui la mano con lo sguardo", "Respira con regolarità"],
    err: "Alzare le spalle verso le orecchie o irrigidire il collo."
  },
  apertura: {
    name: "Apertura braccia a T e Y", alt: "Y-T raise in piedi", frames: 3, secs: 30,
    how: "In piedi davanti alla spalliera, apri le braccia a T all'altezza delle spalle, poi alzale a V (Y) sopra la testa. Scapole che scendono e si avvicinano.",
    tips: ["Petto aperto, collo lungo", "Controlla sia la salita sia la discesa"]
  },
  wall: {
    name: "Wall angel", alt: "Scivolamento delle braccia sul muro", frames: 3, secs: 30,
    how: "Schiena contro la spalliera (o il muro), gomiti e mani a contatto. Fai scivolare le braccia verso l'alto come un angelo senza staccare schiena, gomiti e polsi.",
    tips: ["Costole giù, non inarcare la schiena", "Se i polsi si staccano riduci l'ampiezza"]
  },
  swing: {
    name: "Oscillazioni di braccia", alt: "Arm swing / Arm cross", frames: 3, secs: 30,
    how: "In piedi, oscilla le braccia incrociandole davanti al petto e aprendole in diagonale, con un movimento fluido e rilassato.",
    tips: ["Ginocchia morbide", "Ritmo costante, respira"]
  },
  wgs: {
    name: "Affondo con mano a terra e rotazione", alt: "World's greatest stretch", frames: 4, secs: 30,
    how: "Dalla posizione di affondo lungo con le mani a terra, porta il gomito verso il suolo, poi ruota il busto aprendo il braccio verso l'alto. Cambia lato.",
    tips: ["Sguardo segue la mano che sale", "Gamba posteriore attiva"]
  },

  /* ---------- ESERCIZI PRINCIPALI ---------- */
  bridge: {
    name: "Glute bridge", alt: "Ponte per i glutei", frames: 2,
    how: "Sdraiati sulla schiena con le ginocchia piegate e i piedi a terra alla larghezza delle anche. Spingi sui talloni e solleva il bacino fino ad avere spalle, anche e ginocchia in linea. Stringi i glutei in alto e scendi con controllo.",
    tips: ["Non superare la linea della coscia con il bacino", "Mento leggermente rientrato", "Pausa di 1 secondo in alto"]
  },
  plank: {
    name: "Plank", alt: "Plancia sugli avambracci", frames: 2,
    how: "Avambracci a terra con i gomiti sotto le spalle, corpo in linea retta dalla testa ai talloni. Addome e glutei contratti, respira regolarmente.",
    tips: ["Non lasciar cadere il bacino", "Sguardo a terra, collo neutro"]
  },
  kas: {
    name: "Kas glute bridge a casa", alt: "Hip thrust a schiena inclinata con manubrio", frames: 4,
    how: "Schiena appoggiata al divano (o a una panca) all'altezza delle scapole, manubrio sul bacino. Piedi a terra, spingi sui talloni ed estendi le anche fino ad avere il busto parallelo al suolo. Scendi lentamente.",
    tips: ["Mento al petto, sguardo avanti", "Tibie verticali in alto", "Contrai i glutei, non inarcare la lombare"]
  },
  rem_panca: {
    name: "Rematore singolo su panca", alt: "One-arm dumbbell row", frames: 2,
    how: "Una mano e un ginocchio sulla panca, busto parallelo al suolo. Tira il manubrio verso il fianco portando il gomito indietro, poi scendi con controllo fino ad estensione completa.",
    tips: ["Schiena neutra", "Non ruotare il busto", "Pensa a «tirare con il gomito»"]
  },
  stacchi_a: {
    name: "Stacchi rumeni monopodalici a casa", alt: "Single-leg Romanian deadlift", frames: 4,
    how: "In piedi su una gamba leggermente piegata, manubrio nella mano opposta. Spingi il bacino indietro inclinando il busto in avanti, gamba libera tesa dietro come contrappeso. Risali stringendo il gluteo.",
    tips: ["Schiena dritta, spalle basse", "Fissa un punto a terra per l'equilibrio", "Il manubrio scorre vicino alla gamba"]
  },
  press: {
    name: "Military press con manubri", alt: "Shoulder press in piedi", frames: 3,
    how: "In piedi, manubri alle spalle con i gomiti leggermente avanti. Spingi in alto fino a distendere le braccia sopra la testa, poi riporta lentamente alle spalle.",
    tips: ["Addome e glutei contratti, non inarcare la schiena", "Polsi in linea con gli avambracci"]
  },
  kick: {
    name: "Kickback con elastico", alt: "Glute kickback con banda", frames: 3,
    how: "Appoggiati a una sedia o al muro con la banda attorno alle caviglie o alle ginocchia. Porta la gamba indietro estendendo l'anca e stringendo il gluteo, poi torna lentamente.",
    tips: ["Bacino fermo, non inarcare la lombare", "Movimento corto e controllato"]
  },
  rem_gym: {
    name: "Rematore con manubri", alt: "Bent-over dumbbell row", frames: 3,
    how: "Busto inclinato in avanti con schiena neutra, ginocchia leggermente piegate, manubri lungo le gambe. Tira i manubri verso l'addome portando i gomiti indietro, stringi le scapole, poi scendi con controllo.",
    tips: ["Non arrotondare la schiena", "Collo in linea con la colonna", "Scapole che si avvicinano in alto"]
  },
  stacchi_b: {
    name: "Stacchi rumeni", alt: "Romanian deadlift / Stacco a gambe quasi tese", frames: 3,
    how: "In piedi, piedi alla larghezza delle anche, ginocchia morbide. Spingi il bacino indietro e fai scendere il peso lungo le gambe con una discesa lenta di 4 secondi. Risali spingendo i fianchi in avanti.",
    tips: ["Schiena piatta per tutto il movimento", "Senti l'allungamento dei femorali", "Discesa lenta di 4 secondi"]
  },
  alzate: {
    name: "Alzate laterali", alt: "Lateral raise con manubri",     how: "In piedi con un manubrio per mano lungo i fianchi. Con i gomiti appena flessi, solleva le braccia di lato fino all'altezza delle spalle, poi scendi lentamente senza dondolare.",
    tips: ["Niente slancio con il busto", "Gomiti leggermente più alti dei polsi", "Spalle lontane dalle orecchie"]
  },
  affondi: {
    name: "Affondi statici", alt: "Split squat", frames: 3,
    how: "Posizione a passo lungo, una gamba avanti e l'altra indietro, piedi fissi. Scendi in verticale fino a sfiorare il suolo con il ginocchio posteriore, poi risali spingendo sul tallone anteriore.",
    tips: ["Busto eretto", "Ginocchio anteriore in linea con il piede", "Il passo resta fermo per tutte le ripetizioni"]
  },
  french: {
    name: "French press seduta unilaterale", alt: "Overhead triceps extension a un braccio", frames: 3,
    how: "Siediti su una panca con la schiena dritta. Con un manubrio in una mano sopra la testa, piega il gomito portando il peso dietro la nuca, poi estendi il braccio. Tieni il gomito fermo e vicino alla testa.",
    tips: ["Gomito che punta in alto", "Fai tutte le ripetizioni su un lato e poi cambia"]
  }
};

/* Warm-up: elenco degli esercizi di mobilità */
const MOB_LOWER = ["gatto", "seduta", "squat", "affondo_basso", "crunch", "calci"];   // ordine del video
const MOB_UPPER = ["wgs", "spalle", "braccia", "apertura", "wall", "swing"];   // ordine del video

/* ---------- PROGRESSIONE (6 settimane) ----------
   Regola: nei blocchi settimane 1-3 e 4-6 le ripetizioni salgono di +1 a settimana;
   alla settimana 4 si riparte con un carico maggiore (o una serie in più
   sugli stacchi rumeni). I valori coincidono con quelli del video:
   A sett.1 (kas 4x8, rematore 4x6, stacchi 3x8, press 4x10, kickback 3x10)
   B sett.4 (rematore 4x7, stacchi 4x8, alzate 3x9, affondi 3x9, french 3x13). */
const REPS_STD = (b) => [b, b + 1, b + 2, b + 1, b + 2, b + 3];

function ex(id, opt) { return Object.assign({ ex: id }, opt); }

const WEEK_NOTES = {
  1: "Settimana 1 della tua scheda: scegli il peso giusto basandoti sul cedimento (leggi il messaggio della tua coach nella guida).",
  2: "Stesse serie e ripetizioni della settimana 1: cerca di aumentare il carico quando riesci a farle tutte con tecnica corretta.",
  3: "Ancora le stesse ripetizioni: se arrivi alle ripetizioni indicate con facilità, il peso è basso.",
  4: "Settimana 4: in diversi esercizi sale di 1 ripetizione (come nella tua scheda: alzate 9, affondi 9, French press 13, stacchi 8).",
  5: "Mantieni le ripetizioni della settimana 4 e aumenta il carico quando la tecnica resta pulita.",
  6: "Ultima settimana: stesse ripetizioni della 4 e 5, con il carico più alto che riesci a gestire con tecnica corretta."
};

/* ---------- esercizi aggiuntivi (piano di Lorenzo) ---------- */
Object.assign(EX, {
  deadbug: {
    name: "Dead bug", alt: "Insetto morto (core)", secs: 30,
    how: "Sdraiati sulla schiena con le braccia tese verso il soffitto e le ginocchia piegate a 90° sopra i fianchi. Allunga lentamente un braccio dietro la testa e la gamba opposta in avanti, senza staccare la zona lombare dal pavimento, poi torna e cambia lato.",
    tips: ["Lombare sempre a contatto con il pavimento", "Movimento lento e controllato", "Espira mentre allunghi braccio e gamba"]
  },
  goblet: {
    name: "Goblet squat con manubrio", alt: "Squat con manubrio al petto",
    how: "In piedi con i piedi un po' più larghi delle spalle e le punte leggermente aperte. Tieni il manubrio verticale davanti al petto, gomiti stretti. Scendi con il bacino indietro e in basso fino a cosce parallele (o più), poi spingi sui talloni per risalire.",
    tips: ["Petto alto e schiena neutra", "Ginocchia in linea con le punte dei piedi", "Con 10 kg la difficoltà viene dal tempo lento: scendi in 3 secondi"]
  },
  benchpress: {
    name: "Panca piana con manubri", alt: "Dumbbell bench press",
    how: "Sdraiato sulla panca con i piedi a terra, un manubrio per mano all'altezza del petto. Spingi i manubri verso l'alto fino a distendere le braccia, poi scendi lentamente finché i gomiti sono poco sotto il livello della panca.",
    tips: ["Scapole strette e appoggiate alla panca", "Gomiti a circa 45° dal busto, non larghi", "Pausa di 1 secondo con i manubri al petto: con carichi leggeri è molto efficace"]
  },
  curl: {
    name: "Curl bicipiti con manubri", alt: "Biceps curl alternato",
    how: "In piedi con un manubrio per mano e i palmi rivolti in avanti. Fletti un gomito portando il manubrio verso la spalla senza muovere il braccio, poi scendi lentamente. Alterna le braccia.",
    tips: ["Gomiti fermi lungo i fianchi", "Niente slancio con la schiena", "Scendi in 3 secondi: la fase negativa è la più utile"]
  },
  bulgaro: {
    name: "Squat bulgaro con manubri", alt: "Split squat con piede posteriore sulla panca",
    how: "Metti il collo del piede posteriore sulla panca dietro di te. Fai un passo avanti con l'altra gamba, manubri lungo i fianchi. Scendi in verticale piegando il ginocchio anteriore, poi risali spingendo sul tallone. Completa le ripetizioni e cambia gamba.",
    tips: ["Busto leggermente inclinato in avanti", "Ginocchio anteriore in linea con il piede", "È l'esercizio per le gambe più efficace con manubri leggeri: fallo lento"]
  },
  pushup: {
    name: "Piegamenti con piedi sulla panca", alt: "Decline push-up",
    how: "Mani a terra poco più larghe delle spalle e punte dei piedi appoggiate sulla panca. Corpo in linea retta, addome contratto. Scendi con il petto verso il pavimento e risali spingendo forte.",
    tips: ["Non lasciar cadere il bacino", "Gomiti a circa 45° dal busto", "Se è troppo difficile, tieni i piedi a terra e le mani sulla panca"]
  },
  hipthrust: {
    name: "Hip thrust su panca con manubrio", alt: "Spinta d'anca con manubrio",
    how: "Appoggia la parte alta della schiena al bordo della panca, piedi a terra e manubrio sul bacino. Spingi sui talloni e solleva il bacino fino ad avere busto e cosce in linea, poi scendi con controllo.",
    tips: ["Mento verso il petto, sguardo avanti", "Contrai i glutei in alto per 1–2 secondi", "Con 10 kg: pausa in alto e discesa lenta"]
  }
});

/* ---------- PIANI (uno per profilo) ---------- */
const MOB_L1 = ["squat", "wgs", "swing"];
const MOB_L2 = ["squat", "affondo_basso", "spalle"];
const REPS_L = (b) => [b, b + 2, b, b, b + 2, b];
const SETS_L = [3, 3, 3, 4, 4, 4];
const TEMPO_L = ["2-0-2", "2-0-2", "3-1-1", "3-1-1", "3-1-1", "4-1-1"];
const REST_C = [90, 90, 75, 75, 60, 60];
const REST_I = [60, 60, 45, 45, 40, 40];
const MOB_NOTE_M = "Ripeti ogni esercizio per almeno 30 secondi: intuitivamente, se senti il bisogno di tenere una posizione per qualche secondo in più, sei libera di farlo. È solo un riscaldamento.";
const WARM_NOTE_M = "L'esercizio che troverai subito sotto è il PRIMO ESERCIZIO effettivo del tuo workout. Prima di iniziare a caricare i kg giusti (il tuo carico allenante, con cui fai fatica), fai una serie o due del primo esercizio che troverai sotto, molto leggere. Usa un peso più basso per riscaldarti e abituarti al movimento. Tieniti sulle 8/10 ripetizioni (non stancarti, è un riscaldamento). Queste serie non contarle come allenanti. N.B. Non c'è un video a parte perché mi riferisco sempre all'esercizio sottostante.";
const MOB_NOTE = "Ripeti ogni esercizio per almeno 30 secondi. Se senti il bisogno di tenere una posizione qualche secondo in più puoi farlo: è solo un riscaldamento.";

/* ---------- CARDIO: sessioni guidate a intervalli ---------- */
const fm = (s) => (s % 60 === 0 ? s / 60 + "'" : Math.floor(s / 60) + "'" + String(s % 60).padStart(2, "0") + '"');

/* Martina: corsa da (quasi) zero, camminata alternata a corsa leggera */
/* Martina: riparte dopo uno stop, ma arriva da corse di 5-8,5 km a 7'00"-8'00"/km (Apple Watch).
   Corsa 1 = ripresa a intervalli lunghi; Corsa 2 = corsa continua che cresce di settimana in settimana. */
const MA_C1 = [[300, 60, 5], [420, 60, 4], [600, 60, 3], [720, 60, 3], [1080, 60, 2], [1200, 60, 2]];   // [corsa s, cammino s, ripetizioni]
const MA_C2 = [1200, 1500, 1800, 2100, 2400, 2700];                                                       // minuti di corsa continua (s)
function maPlan(w, v) {
  const segs = [{ t: "warm", s: 300, l: "Camminata veloce" }];
  let sum;
  if (v === 2) {
    const m = MA_C2[w - 1]; segs.push({ t: "run", s: m, l: "Corri a ritmo facile" });
    sum = "5' cammini veloce · " + fm(m) + " di corsa continua facile · 5' defaticamento";
  } else {
    const [r, c, n] = MA_C1[w - 1];
    for (let i = 0; i < n; i++) { segs.push({ t: "run", s: r, l: "Corri piano" }); if (i < n - 1) segs.push({ t: "walk", s: c, l: "Cammina" }); }
    sum = "5' cammini veloce · " + n + " × (" + fm(r) + " corri + " + fm(c) + " cammini) · 5' defaticamento";
  }
  segs.push({ t: "cool", s: 300, l: "Camminata di defaticamento" });
  return { segs, sum };
}
const MA_NOTE = "Ritmo facile: per te significa circa 7'45\"–8'30\" al km, con un battito sotto i 160 bpm (nelle tue corse di febbraio andavi a 153–156 bpm a 8'00\"). Devi riuscire a dire una frase intera. Se parti troppo forte rallenta o cammina: dopo uno stop il fiato torna prima delle gambe, quindi non inseguire i tuoi vecchi ritmi. Se un giorno è troppo duro, ripeti la settimana precedente.";

/* Lorenzo: ha già corso, quindi intervalli veri + corsa continua */
const LO_INT = [[5, 120, 120], [6, 120, 120], [5, 180, 120], [6, 180, 120], [4, 300, 120], [5, 300, 120]];
function loInt(w) {
  const [n, h, e] = LO_INT[w - 1];
  const segs = [{ t: "warm", s: 300, l: "Corsa molto leggera" }];
  for (let i = 0; i < n; i++) { segs.push({ t: "hard", s: h, l: "Corri più veloce" }); if (i < n - 1) segs.push({ t: "easy", s: e, l: "Corri piano (recupero)" }); }
  segs.push({ t: "cool", s: 300, l: "Camminata di defaticamento" });
  return { segs, sum: "5' corsa leggera · " + n + " × (" + fm(h) + " veloce + " + fm(e) + " piano) · 5' defaticamento" };
}
const LO_MIN = [20, 22, 25, 28, 30, 35];
function loCont(w) {
  const m = LO_MIN[w - 1];
  return { segs: [{ t: "warm", s: 300, l: "Camminata veloce" }, { t: "easy", s: m * 60, l: "Corsa continua a ritmo facile" }, { t: "cool", s: 300, l: "Camminata di defaticamento" }],
    sum: "5' cammini veloce · " + m + "' di corsa continua · 5' defaticamento" };
}
const LO_NOTE_INT = "Nei tratti «veloci» vai a un ritmo impegnativo ma sostenibile (circa 7–8 su 10), nei tratti «piano» recupera correndo molto lento. Non partire troppo forte nel primo intervallo.";
const LO_NOTE_CONT = "Ritmo facile da chiacchierata per tutto il tempo: è l'allenamento che costruisce la base. Se ti senti bene nella parte finale, non accelerare: finisci con la stessa cadenza.";

const CARDIO_M = (title, sub, v) => ({ title, sub, items: [{ ph: "main", kind: "cardio", label: v === 2 ? "Corsa continua" : "Corsa e cammina", alt: v === 2 ? "Corsa continua a ritmo facile" : "Ripresa a intervalli lunghi", plan: (w) => maPlan(w, v), note: MA_NOTE }] });
const CARDIO_L1 = { title: "Cardio 1", sub: "Intervalli", items: [{ ph: "main", kind: "cardio", label: "Corsa a intervalli", alt: "Interval running", plan: loInt, note: LO_NOTE_INT }] };
const CARDIO_L2 = { title: "Cardio 2", sub: "Corsa continua", items: [{ ph: "main", kind: "cardio", label: "Corsa continua facile", alt: "Easy steady run", plan: loCont, note: LO_NOTE_CONT }] };

const PLANS = {
  martina: {
    equip: "Manubri, panca, elastico, tappetino e scarpe da corsa",
    sessions: {
      A: {
        title: "Allenamento A", sub: "Glutei e spalle",
        items: [
          { ph: "warm", kind: "mob", label: "Mobilità lower", list: MOB_LOWER, secs: 180, note: MOB_NOTE_M },
          { ph: "warm", kind: "mob", label: "Mobilità upper", list: MOB_UPPER, secs: 180, note: MOB_NOTE_M },
          { ph: "act", ex: "bridge", kind: "reps", bw: true, sets: [1,1,1,1,1,1], reps: [25,25,25,25,25,25], rest: 0 },
          { ph: "act", ex: "plank", kind: "time", sets: [1,1,1,1,1,1], secs: [50,50,50,50,50,50], rest: 0 },
          { ph: "act", kind: "warmup", label: "Serie di riscaldamento", target: "kas", note: WARM_NOTE_M },
          { ph: "main", ex: "kas", kind: "reps", sets: [4,4,4,4,4,4], reps: [8,8,8,9,9,9], rest: 120 },
          { ph: "main", ex: "rem_panca", kind: "reps", sets: [4,4,4,4,4,4], reps: [6,6,6,7,7,7], rest: 120 },
          { ph: "main", ex: "stacchi_a", kind: "reps", sets: [3,3,3,3,3,3], reps: [8,8,8,9,9,9], rest: 120 },
          { ph: "main", ex: "press", kind: "reps", sets: [4,4,4,4,4,4], reps: [10,10,10,11,11,11], rest: 60 },
          { ph: "main", ex: "kick", kind: "reps", sets: [3,3,3,3,3,3], reps: [10,10,10,11,11,11], rest: 60 }
        ]
      },
      B: {
        title: "Allenamento B", sub: "Schiena e gambe",
        items: [
          { ph: "warm", kind: "mob", label: "Mobilità lower", list: MOB_LOWER, secs: 180, note: MOB_NOTE_M },
          { ph: "warm", kind: "mob", label: "Mobilità upper", list: MOB_UPPER, secs: 180, note: MOB_NOTE_M },
          { ph: "act", ex: "plank", kind: "time", sets: [1,1,1,1,1,1], secs: [50,50,50,50,50,50], rest: 0 },
          { ph: "act", kind: "warmup", label: "Serie di riscaldamento", target: "rem_gym", note: WARM_NOTE_M },
          { ph: "main", ex: "rem_gym", kind: "reps", sets: [4,4,4,4,4,4], reps: [7,7,7,7,7,7], rest: 150 },
          { ph: "main", ex: "stacchi_b", kind: "reps", sets: [4,4,4,4,4,4], reps: [6,7,7,8,8,8], rest: 120, note: "Discesa lenta di 4 secondi." },
          { ph: "main", ex: "alzate", kind: "reps", sets: [3,3,3,3,3,3], reps: [8,8,8,9,9,9], rest: 60 },
          { ph: "main", ex: "affondi", kind: "reps", sets: [3,3,3,3,3,3], reps: [8,8,8,9,9,9], rest: 90 },
          { ph: "main", ex: "french", kind: "reps", sets: [3,3,3,3,3,3], reps: [12,12,12,13,13,13], rest: 60 }
        ]
      }
      ,
      C: CARDIO_M("Corsa 1", "Intervalli lunghi", 1),
      D: CARDIO_M("Corsa 2", "Corsa continua", 2)
    },
    order: ["A", "B", "C", "D"],
    cardioNote: (w) => "Corsa 1: " + MA_C1[w - 1][2] + " × (" + fm(MA_C1[w - 1][0]) + " corri + " + fm(MA_C1[w - 1][1]) + " cammini). Corsa 2: " + fm(MA_C2[w - 1]) + " di corsa continua. Settimana tipo: forza A, corsa 1, forza B, corsa 2.",
    weekNotes: WEEK_NOTES
  },

  lorenza: {   /* id interno invariato: il profilo si chiama Lorenzo */
    equip: "Panca piana, manubri fino a 10 kg e scarpe da corsa",
    order: ["A", "B", "C", "D"],
    sessions: {
      A: {
        title: "Full body A", sub: "Gambe, petto e schiena",
        items: [
          { ph: "warm", kind: "mob", label: "Riscaldamento rapido", list: MOB_L1, secs: 180, note: "Tre movimenti, circa 40 secondi ciascuno: bastano per scaldare anche, spalle e schiena. Poi vai dritto al lavoro." },
          { ph: "warm", kind: "warmup", label: "Serie di riscaldamento", target: "goblet",
            note: "Prima dei carichi veri, fai 1-2 serie di goblet squat leggere o a corpo libero (8-10 ripetizioni). Non contarle come serie allenanti." },
          { ph: "main", ex: "goblet", kind: "reps", sets: SETS_L, reps: REPS_L(12), rest: REST_C, tempo: TEMPO_L, note: "Usa il manubrio più pesante che ti permette di restare con 2 ripetizioni di scorta." },
          { ph: "main", ex: "benchpress", kind: "reps", sets: SETS_L, reps: REPS_L(12), rest: REST_C, tempo: TEMPO_L },
          { ph: "main", ex: "rem_panca", kind: "reps", side: true, sets: SETS_L, reps: REPS_L(12), rest: REST_C, tempo: TEMPO_L },
          { ph: "main", ex: "stacchi_b", kind: "reps", sets: SETS_L, reps: REPS_L(12), rest: REST_C, tempo: TEMPO_L },
          { ph: "main", ex: "alzate", kind: "reps", sets: SETS_L, reps: REPS_L(12), rest: REST_I, tempo: TEMPO_L },
          { ph: "main", ex: "curl", kind: "reps", sets: SETS_L, reps: REPS_L(12), rest: REST_I, tempo: TEMPO_L },
          { ph: "main", ex: "plank", kind: "time", sets: [2, 2, 3, 3, 3, 3], secs: [30, 35, 40, 45, 50, 60], rest: 30 }
        ]
      },
      B: {
        title: "Full body B", sub: "Gambe, spalle e core",
        items: [
          { ph: "warm", kind: "mob", label: "Riscaldamento rapido", list: MOB_L2, secs: 180, note: "Tre movimenti, circa 40 secondi ciascuno: bastano per scaldare anche, spalle e schiena. Poi vai dritto al lavoro." },
          { ph: "warm", kind: "warmup", label: "Serie di riscaldamento", target: "bulgaro",
            note: "Prima dei carichi veri, fai 1-2 serie leggere di squat bulgaro a corpo libero (6-8 ripetizioni per gamba). Non contarle come serie allenanti." },
          { ph: "main", ex: "bulgaro", kind: "reps", side: true, sets: SETS_L, reps: REPS_L(10), rest: REST_C, tempo: TEMPO_L, note: "Le ripetizioni sono per gamba." },
          { ph: "main", ex: "pushup", kind: "reps", bw: true, sets: SETS_L, reps: REPS_L(8), rest: REST_C, tempo: TEMPO_L },
          { ph: "main", ex: "rem_gym", kind: "reps", sets: SETS_L, reps: REPS_L(12), rest: REST_C, tempo: TEMPO_L },
          { ph: "main", ex: "hipthrust", kind: "reps", sets: SETS_L, reps: [15, 17, 17, 15, 17, 15], rest: REST_I, tempo: TEMPO_L },
          { ph: "main", ex: "press", kind: "reps", sets: SETS_L, reps: REPS_L(10), rest: REST_C, tempo: TEMPO_L },
          { ph: "main", ex: "french", kind: "reps", sets: SETS_L, reps: REPS_L(12), rest: REST_I, tempo: TEMPO_L, note: "Qui puoi usare un solo manubrio con due mani." },
          { ph: "main", ex: "crunch", kind: "reps", bw: true, sets: [2, 2, 3, 3, 3, 3], reps: [15, 18, 15, 18, 20, 15], rest: 30 }
        ]
      },
      C: CARDIO_L1,
      D: CARDIO_L2
    },
    cardioNote: (w) => "Cardio 1: " + LO_INT[w - 1][0] + " × " + fm(LO_INT[w - 1][1]) + " veloce / " + fm(LO_INT[w - 1][2]) + " piano. Cardio 2: " + LO_MIN[w - 1] + "' di corsa continua facile.",
    weekNotes: {
      1: "Settimana di ingresso: impara i movimenti con tempo 2-0-2 e scegli il manubrio che ti lascia 2-3 ripetizioni di scorta. Settimana tipo: forza A, cardio 1, forza B, cardio 2, con un giorno di riposo ogni tanto.",
      2: "+2 ripetizioni per serie. Stesso manubrio, stesso tempo.",
      3: "Torni alle ripetizioni base ma con tempo più lento (3-1-1): con carichi leggeri la lentezza è ciò che rende l'esercizio più duro.",
      4: "Una serie in più negli esercizi principali: più volume, tempo lento.",
      5: "+2 ripetizioni e recuperi più brevi: più densità di lavoro.",
      6: "Settimana di picco: tempo molto lento (4-1-1) per la massima tensione. Chiudi con ripetizioni pulite."
    }
  }
};

/* ---------- GUIDA ---------- */
const GUIDE_COMMON = [
  { t: "Come è fatto un allenamento", p: [
    "Ogni allenamento ha tre fasi, come nelle app di allenamento più diffuse (Hevy, Strong, Nike Training Club):",
    "**Riscaldamento** (da 3 a 10 minuti a seconda del piano): mobilità e movimenti leggeri per preparare articolazioni e muscoli. È consigliato ma, se hai poco tempo, puoi accorciarlo o saltarlo con il pulsante «Salta».",
    "**Attivazione** (circa 5–10 minuti): pochi esercizi leggeri per «svegliare» i muscoli che userai e una o due serie di prova del primo esercizio. Sono consigliati, anche questi saltabili.",
    "**Allenamento principale** (circa 30–45 minuti): gli esercizi che fanno davvero la differenza. Questi vanno fatti tutti."] },
  { t: "Come leggere serie, ripetizioni e recupero", p: [
    "**4 × 8** significa 4 serie da 8 ripetizioni. Dopo ogni serie segna la spunta: parte il timer del recupero.",
    "Il **recupero** è il tempo di pausa tra una serie e l'altra. Se ti serve un po' di più, usa il pulsante «+15s».",
    "Il **tempo** (es. 3-1-1) indica i secondi di discesa, pausa in basso e salita. Esempio: 3 secondi per scendere, 1 di pausa, 1 per risalire."] },
  { t: "Video, muscoli e coach", p: [
    "Ogni esercizio ha un video che mostra il movimento, con i muscoli che lavorano indicati sotto e l'errore più comune da evitare. Per Martina sono i video della sua scheda, tagliati sul movimento esatto e disponibili anche senza internet. Per Lorenzo sono video di altri coach su YouTube: servono la connessione e a volte compare la pubblicità.",
    "Nel riquadro di ogni esercizio principale trovi **«Fai la prossima serie con il coach»**: il coach conta le ripetizioni a voce, ti dà il ritmo giusto (rispettando il tempo del piano) e ti incoraggia a metà serie e nelle ultime ripetizioni. A fine serie segna la serie come fatta e fa partire il recupero.",
    "Dal menu ⚙ puoi attivare o spegnere la **voce motivazionale**. Su alcuni telefoni la voce parte solo dopo che hai toccato lo schermo almeno una volta."] },
  { t: "Quanto peso usare", p: [
    "Scegli un carico con cui chiudi tutte le serie lasciando 2 ripetizioni «di scorta» (non devi arrivare al cedimento). Se le ripetizioni previste sono tutte facili, la volta dopo aumenta il carico di 1–2 kg o rallenta il movimento.",
    "I kg che inserisci vengono ricordati per la volta successiva."] },
  { t: "Consigli di sicurezza", p: [
    "Esegui sempre la tecnica prima del carico. In caso di dolore acuto, fermati.",
    "Bevi acqua e respira: espira nello sforzo, inspira nel ritorno.",
    "Se hai problemi di salute, consulta il medico prima di iniziare. Questa app non sostituisce un professionista."] }
];
const GUIDE_BY = {
  martina: [
    { t: "Il messaggio della tua coach", p: [
      "«Per scegliere il peso giusto devi basarti sul **CEDIMENTO**. Il peso giusto ti permetterà di arrivare a malapena alle ripetizioni indicate, sfinita ma con la tecnica sempre corretta. Se fai più ripetizioni di quelle indicate significa che il peso è basso. Quando dovrai aumentare kg o ripetizioni lo indicherò io.»"] },
    { t: "Il tuo piano", p: [
      "Programma di 6 settimane con 4 allenamenti a settimana: 2 di forza, **A** (glutei e spalle) e **B** (schiena e gambe), e 2 di **corsa** (Corsa 1 e Corsa 2). Un esempio di settimana: A, corsa, B, corsa, con almeno un giorno di riposo ogni tanto.",
      "Allenamento A: mobilità lower e upper, glute bridge, plank, serie di riscaldamento, poi 5 esercizi principali (kas glute bridge, rematore singolo su panca, stacchi rumeni monopodalici, military press, kickback con elastico).",
      "Allenamento B: mobilità lower e upper, plank, serie di riscaldamento, poi 5 esercizi principali (rematore con manubri, stacchi rumeni, alzate laterali, affondi statici, French press seduta unilaterale).",
      "Gli esercizi, l'ordine, i video e i numeri sono quelli della scheda della tua coach. I video sono tagliati sul movimento esatto di ogni esercizio e funzionano anche senza internet."] },
    { t: "La progressione", p: [
      "Nel video della tua scheda si vedono i numeri della **settimana 1** (A e B) e della **settimana 4** (B). Le altre settimane le ho ricavate con la stessa logica (circa +1 ripetizione ogni 3 settimane, recuperi invariati): conferma sempre con la tua coach, perché l'aumento di kg o ripetizioni lo decide lei."] },
    { t: "Le corse: come riparti", p: [
      "Dalle foto dell'Apple Watch vedo che correvi 5 km a 7'00\"/km, 6,4 km a 7'48\" e 8,5 km in 69 minuti a 8'03\"/km. Ora riparti dopo uno stop, quindi il piano ti riporta lì senza bruciare le tappe: non è da zero.",
      "**Corsa 1** (intervalli lunghi): la settimana 1 sono 5 × (5' di corsa + 1' di camminata); poi i tratti si allungano fino a 2 × 20'. **Corsa 2** (continua): parte da 20' e sale di 5' a settimana fino a 45'. Ogni uscita comincia con 5' di camminata veloce e finisce con 5' di defaticamento.",
      "Ritmo facile: circa 7'45\"–8'30\"/km e battito sotto i 160 bpm. Se non riesci a dire una frase intera, rallenta. Se una settimana è troppo dura, ripeti la precedente: dopo uno stop il fiato torna prima delle gambe.",
      "L'app ti guida con un timer a voce che dice quando correre e quando camminare. Tieni lo schermo acceso (l'app prova a farlo da sola) e metti le cuffie. Alla fine puoi segnare i chilometri. Se hai dolore a ginocchia o caviglie, fermati e consulta un medico o un fisioterapista."] },
    { t: "Diario allenamenti", p: [
      "Nel **Diario** (menu ⚙ o riquadro nella home) registri i dati reali di ogni seduta: durata, distanza, battito medio e massimo, calorie e sforzo percepito. Li leggi dall'app Fitness o Salute del tuo iPhone / Apple Watch e li riporti qui.",
      "Dentro ogni allenamento trovi anche il pulsante **«Aggiungi i dati di questo allenamento»**, che apre il diario già compilato con la seduta e la settimana giusta.",
      "Il diario si sincronizza tra i tuoi dispositivi come i progressi e mostra il riepilogo della settimana e i minuti per ogni settimana del piano."] }
  ],
  lorenza: [
    { t: "Il tuo piano", p: [
      "Programma di 6 settimane con 4 allenamenti a settimana: 2 di forza a corpo intero, **Full body A** e **Full body B**, e 2 di cardio, **Cardio 1** (intervalli) e **Cardio 2** (corsa continua). Un esempio di settimana: A, cardio 1, B, cardio 2, con almeno un giorno di riposo ogni tanto.",
      "Il riscaldamento è breve (3 minuti più una o due serie di prova) perché serve a prepararti, non a stancarti: poi vai subito agli esercizi principali.",
      "Attrezzatura necessaria: una panca piana, manubri fino a 10 kg e scarpe da corsa. Nessun altro attrezzo.",
      "Full body A: goblet squat, panca piana con manubri, rematore a un braccio su panca, stacchi rumeni, alzate laterali, curl e plank.",
      "Full body B: squat bulgaro, piegamenti con piedi sulla panca, rematore a busto inclinato, hip thrust su panca, military press, French press e crunch."] },
    { t: "Cardio: intervalli e corsa continua", p: [
      "**Cardio 1 (intervalli)**: 5 minuti di corsa leggera, poi tratti veloci alternati a tratti piano (da 5 × 2' / 2' nella settimana 1 fino a 5 × 5' / 2' nella settimana 6), poi 5 minuti di defaticamento camminando.",
      "**Cardio 2 (corsa continua)**: corsa facile e costante, da 20 minuti nella settimana 1 a 35 minuti nella settimana 6, preceduta e seguita da 5 minuti di camminata.",
      "Se un giorno non puoi correre, sostituisci con bici o ellittica per lo stesso tempo. Non fare il cardio intenso subito prima dell'allenamento di forza delle gambe."] },
    { t: "Come progredire con soli 10 kg", p: [
      "Con manubri leggeri non si cresce aggiungendo peso, ma rendendo ogni serie più difficile. Il piano lo fa in 4 modi, uno dopo l'altro:",
      "**Più ripetizioni** (settimana 2 e 5): +2 ripetizioni per serie.",
      "**Tempo più lento** (settimane 3–6): 3 secondi per scendere, 1 di pausa. Dalla settimana 6, 4 secondi di discesa: molto più duro con lo stesso peso.",
      "**Più serie** (settimana 4): da 3 a 4 serie.",
      "**Recuperi più brevi** (settimana 5): meno pausa, più densità.",
      "Se un esercizio è ancora troppo facile, passa alla versione a un solo arto (es. hip thrust su una gamba) o aggiungi una pausa di 2 secondi nel punto più difficile."] }
  ]
};

/* ---------- errori comuni (come un trainer che corregge) ---------- */
const ERRORS = {
  calci: "Inarcare la schiena per spingere la gamba più in alto.",
  gatto: "Muoversi a scatti invece di far scorrere la colonna vertebra dopo vertebra.",
  seduta: "Staccare i piedi da terra o curvare la schiena.",
  squat: "Sollevare i talloni o far cadere le ginocchia verso l'interno.",
  affondo_basso: "Ruotare dalla zona lombare invece che dal torace.",
  crunch: "Tirare il collo con le mani invece di sollevare con l'addome.",
  spalle: "Alzare le spalle verso le orecchie.",
  apertura: "Inarcare la schiena quando le braccia salgono.",
  wall: "Staccare i gomiti dal muro o inarcare la zona lombare.",
  swing: "Irrigidire le ginocchia e usare lo slancio del busto.",
  wgs: "Far crollare il bacino o la gamba posteriore.",
  bridge: "Spingere con la zona lombare invece che con i glutei.",
  plank: "Lasciar cadere il bacino o alzarlo troppo.",
  kas: "Inarcare la schiena senza spingere sui talloni.",
  rem_panca: "Ruotare il busto per aiutarsi nella trazione.",
  stacchi_a: "Arrotondare la schiena o ruotare il bacino.",
  press: "Inarcare la schiena spingendo il peso sopra la testa.",
  kick: "Inarcare la zona lombare per portare la gamba più in alto.",
  rem_gym: "Usare lo slancio del busto invece della schiena.",
  stacchi_b: "Piegare troppo le ginocchia trasformando lo stacco in uno squat.",
  affondi: "Perdere l'equilibrio spingendo il ginocchio oltre la punta del piede.",
  french: "Aprire il gomito in fuori o muovere la spalla.",
  alzate: "Alzare i manubri sopra le spalle usando lo slancio.",
  deadbug: "Staccare la zona lombare dal pavimento.",
  goblet: "Far cadere le ginocchia all'interno o arrotondare la schiena.",
  benchpress: "Allargare troppo i gomiti o rimbalzare il peso sul petto.",
  curl: "Dondolare il busto per aiutarsi.",
  bulgaro: "Lasciar cedere il ginocchio anteriore verso l'interno.",
  pushup: "Far cadere il bacino o scendere con la testa avanti.",
  hipthrust: "Inarcare la schiena in alto invece di spingere con i glutei."
};
Object.keys(ERRORS).forEach((id) => { if (EX[id]) EX[id].err = ERRORS[id]; });
