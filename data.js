/* ============================================================
   DATI: esercizi + piano di 6 settimane (2 allenamenti/settimana)
   Fotogrammi in img/<id>_<n>.jpg  (estratti dal video "esercizi")
   ============================================================ */

const EX = {
  /* ---------- MOBILITA' LOWER (riscaldamento) ---------- */
  calci: {
    name: "Calci frontali a gamba tesa", alt: "Leg swing frontale", frames: 3, secs: 40,
    how: "In piedi, una mano sul fianco. Porta la gamba tesa avanti e indietro come un pendolo, controllando il movimento. Busto stabile, addome attivo.",
    tips: ["Cambia gamba a metà tempo", "Ampiezza progressiva, senza strappi"]
  },
  gatto: {
    name: "Gatto-cammello", alt: "Cat-cow a quattro zampe", frames: 2, secs: 40,
    how: "A quattro zampe, mani sotto le spalle e ginocchia sotto le anche. Inarca la schiena verso l'alto (gatto), poi scendi con il bacino e alza lo sguardo (cammello).",
    tips: ["Muovi tutta la colonna, vertebra dopo vertebra", "Respira con il movimento"]
  },
  seduta: {
    name: "Rotazione bacino da seduta", alt: "90/90 hip switch", frames: 3, secs: 40,
    how: "Seduta a terra con le ginocchia piegate. Lascia cadere entrambe le ginocchia da un lato e poi dall'altro, ruotando il bacino e restando con il busto alto.",
    tips: ["Mani d'appoggio dietro, schiena lunga", "Mantieni i piedi a contatto con il suolo"]
  },
  squat: {
    name: "Squat profondo con mani giunte", alt: "Prying squat / Cossack squat", frames: 3, secs: 40,
    how: "Gambe larghe, scendi in uno squat profondo con le mani giunte davanti al petto e i gomiti che spingono le ginocchia in fuori. Sposta il peso a destra e a sinistra.",
    tips: ["Talloni a terra", "Petto alto, ginocchia in linea con i piedi"]
  },
  affondo_basso: {
    name: "Affondo basso con rotazione", alt: "Low lunge con apertura del busto", frames: 2, secs: 40,
    how: "Da un affondo profondo con il ginocchio posteriore vicino al suolo, ruota il busto verso la gamba avanti aprendo il braccio. Torna al centro e cambia lato.",
    tips: ["Bacino basso e stabile", "Il movimento viene dal torace, non dalla zona lombare"]
  },
  crunch: {
    name: "Mini crunch supino", alt: "Abdominal curl-up", frames: 3, secs: 40,
    how: "Sdraiata sulla schiena, ginocchia piegate e piedi a terra. Scivola con le mani lungo le cosce sollevando appena testa e spalle, poi rilascia lentamente.",
    tips: ["Mento leggermente rientrato", "Lombare a contatto con il tappetino"]
  },

  /* ---------- MOBILITA' UPPER (riscaldamento) ---------- */
  spalle: {
    name: "Abbraccio con circonduzione dei gomiti", alt: "Shoulder circles con braccia incrociate", frames: 4, secs: 40,
    how: "In piedi di profilo, incrocia le braccia sul petto come in un abbraccio. Solleva i gomiti e ruota le spalle in modo ampio e controllato.",
    tips: ["Non alzare le spalle verso le orecchie", "Cambia verso di rotazione a metà tempo"]
  },
  apertura: {
    name: "Apertura braccia a T e Y", alt: "Y-T raise in piedi", frames: 3, secs: 40,
    how: "In piedi davanti alla spalliera, apri le braccia a T all'altezza delle spalle, poi alzale a V (Y) sopra la testa. Scapole che scendono e si avvicinano.",
    tips: ["Petto aperto, collo lungo", "Controlla sia la salita sia la discesa"]
  },
  wall: {
    name: "Wall angel", alt: "Scivolamento delle braccia sul muro", frames: 3, secs: 40,
    how: "Schiena contro la spalliera (o il muro), gomiti e mani a contatto. Fai scivolare le braccia verso l'alto come un angelo senza staccare schiena, gomiti e polsi.",
    tips: ["Costole giù, non inarcare la schiena", "Se i polsi si staccano riduci l'ampiezza"]
  },
  swing: {
    name: "Oscillazioni di braccia", alt: "Arm swing / Arm cross", frames: 3, secs: 40,
    how: "In piedi, oscilla le braccia incrociandole davanti al petto e aprendole in diagonale, con un movimento fluido e rilassato.",
    tips: ["Ginocchia morbide", "Ritmo costante, respira"]
  },
  wgs: {
    name: "Affondo con mano a terra e rotazione", alt: "World's greatest stretch", frames: 4, secs: 40,
    how: "Dalla posizione di affondo lungo con le mani a terra, porta il gomito verso il suolo, poi ruota il busto aprendo il braccio verso l'alto. Cambia lato.",
    tips: ["Sguardo segue la mano che sale", "Gamba posteriore attiva"]
  },

  /* ---------- ESERCIZI PRINCIPALI ---------- */
  bridge: {
    name: "Glute bridge", alt: "Ponte per i glutei", frames: 2,
    how: "Sdraiata sulla schiena, ginocchia piegate e piedi a terra alla larghezza delle anche. Spingi sui talloni e solleva il bacino fino ad avere spalle, anche e ginocchia in linea. Stringi i glutei in alto e scendi con controllo.",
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
    how: "Appoggiata a una sedia o al muro con la banda attorno alle caviglie o alle ginocchia. Porta la gamba indietro estendendo l'anca e stringendo il gluteo, poi torna lentamente.",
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
    name: "Alzate laterali", alt: "Lateral raise con manubri", svg: "alzate",
    how: "In piedi con un manubrio per mano lungo i fianchi. Con i gomiti appena flessi, solleva le braccia di lato fino all'altezza delle spalle, poi scendi lentamente senza dondolare.",
    tips: ["Niente slancio con il busto", "Gomiti leggermente più alti dei polsi", "Spalle lontane dalle orecchie"]
  },
  affondi: {
    name: "Affondi statici", alt: "Split squat", frames: 3,
    how: "Posizione a passo lungo, una gamba avanti e l'altra indietro, piedi fissi. Scendi in verticale fino a sfiorare il suolo con il ginocchio posteriore, poi risali spingendo sul tallone anteriore.",
    tips: ["Busto eretto", "Ginocchio anteriore in linea con il piede", "Il passo resta fermo per tutte le ripetizioni"]
  },
  french: {
    name: "French press seduta unilaterale", alt: "Overhead triceps extension a un braccio", frames: 3,
    how: "Seduta su una panca con schiena dritta. Con un manubrio in una mano sopra la testa, piega il gomito portando il peso dietro la nuca, poi estendi il braccio. Tieni il gomito fermo e vicino alla testa.",
    tips: ["Gomito che punta in alto", "Fai tutte le ripetizioni su un lato e poi cambia"]
  }
};

/* Warm-up: elenco degli esercizi di mobilità */
const MOB_LOWER = ["calci", "gatto", "seduta", "squat", "affondo_basso", "crunch"];
const MOB_UPPER = ["spalle", "apertura", "wall", "swing", "wgs"];

/* ---------- PROGRESSIONE (6 settimane) ----------
   Regola: nei blocchi settimane 1-3 e 4-6 le ripetizioni salgono di +1 a settimana;
   alla settimana 4 si riparte con un carico maggiore (o una serie in più
   sugli stacchi rumeni). I valori coincidono con quelli del video:
   A sett.1 (kas 4x8, rematore 4x6, stacchi 3x8, press 4x10, kickback 3x10)
   B sett.4 (rematore 4x7, stacchi 4x8, alzate 3x9, affondi 3x9, french 3x13). */
const REPS_STD = (b) => [b, b + 1, b + 2, b + 1, b + 2, b + 3];

function ex(id, opt) { return Object.assign({ ex: id }, opt); }

const SESSIONS = {
  A: {
    title: "Allenamento A",
    sub: "Glutei e spalle",
    items: [
      { kind: "mob", label: "Mobilità lower", list: MOB_LOWER, secs: 240,
        note: "Ripeti ogni esercizio per almeno 30 secondi. Se senti il bisogno di tenere una posizione qualche secondo in più sei libera di farlo: è solo un riscaldamento." },
      { kind: "mob", label: "Mobilità upper", list: MOB_UPPER, secs: 240,
        note: "Ripeti ogni esercizio per almeno 30 secondi. Se senti il bisogno di tenere una posizione qualche secondo in più sei libera di farlo: è solo un riscaldamento." },
      ex("bridge", { kind: "reps", sets: [1,1,1,1,1,1], reps: [25,25,28,28,30,30], rest: 0 }),
      ex("plank",  { kind: "time", sets: [1,1,1,1,1,1], secs: [50,50,55,55,60,60], rest: 0 }),
      { kind: "warmup", label: "Serie di riscaldamento", target: "kas",
        note: "Prima di caricare i kg giusti, fai 1-2 serie del primo esercizio con un peso molto leggero (8-10 ripetizioni, senza arrivare a cedimento). Non contarle come serie allenanti." },
      ex("kas",       { kind: "reps", sets: [4,4,4,4,4,4], reps: REPS_STD(8),  rest: 120 }),
      ex("rem_panca", { kind: "reps", sets: [4,4,4,4,4,4], reps: REPS_STD(6),  rest: 120 }),
      ex("stacchi_a", { kind: "reps", sets: [3,3,3,4,4,4], reps: [8,9,10,8,9,10], rest: 120 }),
      ex("press",     { kind: "reps", sets: [4,4,4,4,4,4], reps: REPS_STD(10), rest: 60 }),
      ex("kick",      { kind: "reps", sets: [3,3,3,3,3,3], reps: REPS_STD(10), rest: 60 })
    ]
  },
  B: {
    title: "Allenamento B",
    sub: "Schiena e gambe",
    items: [
      { kind: "mob", label: "Mobilità lower", list: MOB_LOWER, secs: 240,
        note: "Ripeti ogni esercizio per almeno 30 secondi. Se senti il bisogno di tenere una posizione qualche secondo in più sei libera di farlo: è solo un riscaldamento." },
      { kind: "mob", label: "Mobilità upper", list: MOB_UPPER, secs: 240, assumed: true,
        note: "Nel video questo punto non era visibile: ho ripreso la mobilità upper dell'allenamento A." },
      ex("bridge", { kind: "reps", sets: [1,1,1,1,1,1], reps: [25,25,28,28,30,30], rest: 0, assumed: true }),
      { kind: "warmup", label: "Serie di riscaldamento", target: "rem_gym",
        note: "Prima di iniziare, fai 1-2 serie leggere del primo esercizio (8-10 ripetizioni, senza arrivare a cedimento). Non contarle come serie allenanti." },
      ex("rem_gym",   { kind: "reps", sets: [4,4,4,4,4,4], reps: REPS_STD(6), rest: 150 }),
      ex("stacchi_b", { kind: "reps", sets: [3,3,3,4,4,4], reps: [8,9,10,8,9,10], rest: 120, note: "Discesa lenta di 4 secondi." }),
      ex("alzate",    { kind: "reps", sets: [3,3,3,3,3,3], reps: REPS_STD(8), rest: 60 }),
      ex("affondi",   { kind: "reps", sets: [3,3,3,3,3,3], reps: REPS_STD(8), rest: 90 }),
      ex("french",    { kind: "reps", sets: [3,3,3,3,3,3], reps: REPS_STD(12), rest: 60, note: "Tutte le ripetizioni su un braccio, poi cambia." })
    ]
  }
};

const WEEK_NOTES = {
  1: "Settimana di ingresso: impara i movimenti e scegli un carico con cui chiudi tutte le serie con 2 ripetizioni di scorta.",
  2: "+1 ripetizione per serie. Stesso carico della settimana 1.",
  3: "Picco del blocco: +1 ripetizione. Se chiudi tutte le serie con tecnica pulita, aumenta il carico di 1-2 kg la prossima settimana.",
  4: "Nuovo blocco: riparti dalle ripetizioni più basse con carico maggiore (stacchi rumeni: una serie in più).",
  5: "+1 ripetizione per serie. Mantieni la tecnica.",
  6: "Ultima settimana: massime ripetizioni del blocco. Dai tutto, ma sempre con tecnica pulita."
};
