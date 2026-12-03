/* ═══════════════════════════════════════════════════════════════════════
   RADAR XLH — Dataset Ufficiale delle 3 Survey Dinamiche
   Moduli: 01:03:00 (Baseline) · 03:04:00 (Intermedia) · 07:04:00 (Finale)
   Contenuti integrali estratti dai documenti DOCX validati.
   ═══════════════════════════════════════════════════════════════════════ */

const SHARED_Q01 = {
  id: "q01",
  num: "01",
  section: "Contesto professionale",
  title: "Il tuo osservatorio clinico e territoriale",
  rule: "Una scelta per ciascun campo.",
  prompt: "Da quale contesto contribuisci a questa ricognizione?",
  type: "multi_group_radio",
  groups: [
    {
      key: "disciplina",
      label: "Disciplina principale",
      layout: "grid-2",
      options: [
        { value: "pls", label: "Pediatra di Libera Scelta / Pediatra territoriale" },
        { value: "mmg", label: "Medico di Medicina Generale" },
        { value: "ortopedico", label: "Ortopedico / Ortopedico pediatrico" },
        { value: "odontoiatra", label: "Odontoiatra / Pedodontista / Chirurgo maxillo-facciale" },
        { value: "reumatologo", label: "Reumatologo" },
        { value: "fisiatra", label: "Fisiatra / Medico della riabilitazione" },
        { value: "endocrinologo", label: "Endocrinologo" },
        { value: "nefrologo", label: "Nefrologo" },
        { value: "altro", label: "Altro", hasOtherInput: true, otherPlaceholder: "Specifica la disciplina..." }
      ]
    },
    {
      key: "setting",
      label: "Setting prevalente",
      layout: "pills",
      options: [
        { value: "cure_primarie", label: "Cure primarie territoriali" },
        { value: "ospedale_prossimita", label: "Ospedale / struttura di prossimità" },
        { value: "centro_specialistico", label: "Centro specialistico / AOU / IRCCS" },
        { value: "libera_professione", label: "Libera professione" },
        { value: "altro", label: "Altro", hasOtherInput: true, otherPlaceholder: "Specifica il setting..." }
      ]
    },
    {
      key: "macro_area",
      label: "Macro-area di esercizio",
      layout: "pills",
      options: [
        { value: "nord_ovest", label: "Nord-Ovest" },
        { value: "nord_est", label: "Nord-Est" },
        { value: "centro", label: "Centro" },
        { value: "sud", label: "Sud" },
        { value: "isole", label: "Isole" }
      ]
    }
  ]
};

const SHARED_Q02 = (section) => ({
  id: "q02",
  num: "02",
  section,
  title: "L’esperienza che sostiene la tua osservazione",
  rule: "Una risposta per riga — Persone distinte.",
  prompt: "Nel periodo indicato, quanti pazienti hai personalmente valutato nelle seguenti situazioni? Le righe possono sovrapporsi: non sommarle.",
  type: "matrix_radio",
  rowHeader: "Situazione",
  columns: ["0", "1", "2–5", "6 o più", "Non ricordo"],
  rows: [
    { key: "nuovi_sospetti", label: "Nuovi sospetti di XLH / rachitismo ipofosfatemico formulati nel periodo." },
    { key: "indirizzati", label: "Tra questi, pazienti indirizzati ad approfondimento specialistico." },
    { key: "conferma", label: "Tra i sospetti, pazienti per i quali hai ricevuto conferma specialistica di XLH." },
    { key: "gia_confermata", label: "Pazienti con XLH già confermata prima del periodo, che hai seguito o valutato." }
  ]
});

const SHARED_Q03 = (section) => ({
  id: "q03",
  num: "03",
  section,
  title: "Dal reperto al sospetto: un episodio della tua pratica",
  rule: "Campo aperto — Episodio sintetico, anche senza conferma diagnostica.",
  prompt: "Ripensa all’ultima valutazione nel periodo in cui hai considerato un disordine del fosfato o una possibile XLH. Quale osservazione iniziale, e quale successiva associazione di elementi, ti hanno portato ad ampliare l’inquadramento oltre il singolo problema d’organo?",
  type: "episode_open",
  phaseLabel: "Fase di vita dell’episodio",
  phases: ["Età pediatrica", "Transizione", "Età adulta"],
  textLabel: "Reperto iniziale → elementi messi in relazione → motivo dell’approfondimento",
  textPlaceholder: "Descrivi sinteticamente l’episodio clinico (senza nomi, date o dati identificativi)...",
  alternatives: [
    { value: "nessun_episodio", label: "Non ho avuto un episodio comparabile nel periodo." },
    { value: "non_ricordo", label: "Non ricordo abbastanza per descriverlo." }
  ],
  note: "Se manca un episodio, non ricostruirne uno ipotetico. Nelle domande sulle priorità puoi comunque esprimere il tuo punto di vista professionale."
});

const SHARED_Q04_REDFLAGS = (section) => ({
  id: "q04",
  num: "04",
  section,
  title: "Le associazioni di red flags che orientano la tua lettura",
  rule: "Scelta multipla — Fino a 3; l’ultima opzione è esclusiva.",
  prompt: "Quali associazioni hanno maggiore peso nel tuo ragionamento quando consideri una possibile XLH? Indica quelle più rilevanti per il tuo osservatorio, sulla base dell’esperienza o del giudizio professionale.",
  type: "multi_select_capped",
  maxSelect: 3,
  options: [
    { value: "crescita_deformita", label: "Rallentamento della crescita con deformità progressive degli arti inferiori." },
    { value: "ascessi_dentali", label: "Ascessi dentali spontanei senza carie associati a una storia scheletrica suggestiva." },
    { value: "pseudofratture", label: "Pseudofratture o fratture da trauma lieve associate a ipofosfatemia persistente." },
    { value: "entesopatie", label: "Entesopatie o artrosi precoci nell’adulto con storia di rachitismo o deformità dall’infanzia." },
    { value: "familiarita", label: "Manifestazioni anche lievi in una persona con familiarità per XLH / rachitismo ipofosfatemico." },
    { value: "ipofosfatemia_renale", label: "Ipofosfatemia persistente con elementi indicativi di perdita renale di fosfato." },
    { value: "altra", label: "Altra associazione", hasOtherInput: true, otherPlaceholder: "Specifica l’associazione clinica..." },
    { value: "non_sufficienti", label: "Non ho elementi sufficienti per indicare una priorità.", exclusive: true }
  ]
});

const SHARED_Q05 = (section) => ({
  id: "q05",
  num: "05",
  section,
  title: "Le informazioni realmente disponibili nell’inquadramento",
  rule: "Una risposta per riga; se l’informazione era disponibile in più fasi, indica la prima.",
  prompt: "Nell’episodio della domanda 3, quali informazioni hai potuto utilizzare e in quale fase erano disponibili, anche se prodotte da altri professionisti?",
  type: "matrix_radio",
  rowHeader: "Informazione",
  columns: ["Prima dell’invio", "Solo dopo l’invio", "Non reperita", "Non pertinente", "Non ricordo"],
  rows: [
    { key: "fosfatemia", label: "Fosfatemia con riferimento per età ed eventuale andamento nel tempo." },
    { key: "altri_biochimici", label: "Altri dati biochimici disponibili, ad esempio ALP, calcio, PTH o 25(OH)D." },
    { key: "gestione_renale", label: "Elementi sulla gestione renale del fosfato, ad esempio TRP o TmP/GFR, quando pertinenti." },
    { key: "documentazione", label: "Documentazione radiologica, odontoiatrica o specialistica utile a integrare i reperti." }
  ],
  bypassOption: {
    value: "nessun_episodio",
    label: "Nessun episodio comparabile / non ricordo i dati (lascia la matrice vuota)."
  },
  note: "La matrice descrive dati accessibili, non un protocollo di esami. Senza invio, la prima colonna indica i dati disponibili durante il tuo inquadramento."
});

const SHARED_Q06 = (section) => ({
  id: "q06",
  num: "06",
  section,
  title: "La mappa delle competenze e dei servizi accessibili",
  rule: "Una risposta per riga; segnalazione della struttura facoltativa.",
  prompt: "Per ciascuna area di bisogno, quale livello di conoscenza del riferimento e delle modalità di accesso descrive oggi il tuo territorio professionale?",
  type: "matrix_radio",
  rowHeader: "Area di servizio",
  columns: ["Accesso noto", "Accesso da chiarire", "Riferimento non individuato", "Non valutabile"],
  rows: [
    { key: "area_a", label: "A · Inquadramento metabolico e presa in carico in età pediatrica." },
    { key: "area_b", label: "B · Inquadramento metabolico e presa in carico in età adulta." },
    { key: "area_c", label: "C · Genetica clinica e valutazione mirata dei familiari a rischio." },
    { key: "area_d", label: "D · Raccordo odontoiatrico nel percorso della persona con XLH." },
    { key: "area_e", label: "E · Raccordo ortopedico con l’inquadramento metabolico." },
    { key: "area_f", label: "F · Riabilitazione e valutazione dei bisogni funzionali." },
    { key: "area_g", label: "G · Coordinamento della transizione pediatrico-adulto o della ripresa del follow-up." }
  ],
  optionalRef: {
    label: "Riferimento facoltativo (segnalazione da verificare con le strutture)",
    areas: ["A", "B", "C", "D", "E", "F", "G"],
    placeholder: "Struttura / Provincia (es. AOU Careggi, Firenze)"
  },
  note: "Le prime due colonne presuppongono un riferimento identificato. Le segnalazioni vanno verificate con le strutture; «non individuato» non significa «servizio assente»."
});

const SHARED_Q07 = (section) => ({
  id: "q07",
  num: "07",
  section,
  title: "L’invio come passaggio clinico condiviso",
  rule: "Figura/servizio: una scelta. Quesito clinico: campo breve facoltativo.",
  prompt: "Nell’ultimo invio per sospetta XLH effettuato nel periodo, quale primo interlocutore hai coinvolto e quale problema clinico gli hai chiesto di approfondire?",
  type: "radio_with_open",
  options: [
    { value: "endocrinologo", label: "Endocrinologo, anche pediatrico" },
    { value: "nefrologo", label: "Nefrologo, anche pediatrico" },
    { value: "internista", label: "Internista" },
    { value: "reumatologo", label: "Reumatologo" },
    { value: "ortopedico", label: "Ortopedico, anche pediatrico" },
    { value: "pediatra", label: "Pediatra" },
    { value: "team_multidisciplinare", label: "Team multidisciplinare XLH / malattie metaboliche dell’osso" },
    { value: "altro", label: "Altro servizio/figura", hasOtherInput: true, otherPlaceholder: "Specifica servizio o figura..." },
    { value: "nessun_invio", label: "Nessun invio pertinente nel periodo", isNoReferral: true },
    { value: "non_ricordo", label: "Non ricordo abbastanza", isNoReferral: true }
  ],
  openLabel: "Quesito o elemento decisivo comunicato nell’invio, senza dati identificativi (facoltativo):",
  openPlaceholder: "Es. ipofosfatemia persistente con deformità arti inferiori e familiarità..."
});

const SHARED_Q08_FATTORI = (section) => ({
  id: "q08",
  num: "08",
  section,
  title: "I fattori che hanno orientato la scelta del referente",
  rule: "Scelta multipla — Fino a 2; le ultime due opzioni sono esclusive.",
  prompt: "Quali fattori hanno inciso maggiormente sulla scelta del referente in questo invio?",
  type: "multi_select_capped",
  maxSelect: 2,
  options: [
    { value: "competenza", label: "Competenza specifica coerente con il quesito e con l’età del paziente." },
    { value: "percorso_definito", label: "Percorso XLH o modalità di accesso già definiti." },
    { value: "confronto_diretto", label: "Possibilità di confronto diretto con un collega conosciuto." },
    { value: "tempi_accesso", label: "Tempi di accesso o disponibilità di una valutazione." },
    { value: "prossimita", label: "Prossimità territoriale e sostenibilità del percorso per paziente/famiglia." },
    { value: "raccordo_discipline", label: "Disponibilità di un raccordo tra più discipline." },
    { value: "altro", label: "Altro", hasOtherInput: true, otherPlaceholder: "Specifica altro fattore..." },
    { value: "nessun_invio", label: "Nessun invio pertinente nel periodo.", exclusive: true },
    { value: "non_ricordo", label: "Non ricordo abbastanza per rispondere.", exclusive: true }
  ]
});

const SHARED_Q09 = (section) => ({
  id: "q09",
  num: "09",
  section,
  title: "La restituzione e la continuità dopo l’invio",
  rule: "Una risposta per riga; se non hai effettuato invii, usa l’opzione dedicata.",
  prompt: "Per l’invio della domanda 7, quali passaggi hai potuto osservare o documentare fino a oggi?",
  type: "matrix_radio",
  rowHeader: "Passaggio del percorso",
  columns: ["Sì", "Non ancora", "Non previsto", "Non so"],
  rows: [
    { key: "valutazione_effettuata", label: "La valutazione specialistica è stata effettuata." },
    { key: "esito_tornato", label: "L’esito della valutazione è tornato disponibile al professionista inviante." },
    { key: "piano_followup", label: "Sono stati esplicitati un piano successivo e la responsabilità del follow-up." },
    { key: "canale_confronto", label: "È disponibile un canale di confronto diretto tra professionisti sul caso." }
  ],
  bypassOption: {
    value: "nessun_invio",
    label: "Nessun invio pertinente nel periodo (lascia la matrice vuota)."
  },
  note: "Iter aperto, esito non conosciuto e passaggio non previsto sono condizioni diverse; non equivalgono automaticamente a interruzione assistenziale."
});

const SHARED_Q10_FAMIGLIA = (section) => ({
  id: "q10",
  num: "10",
  section,
  title: "La ricostruzione familiare nell’esperienza concreta",
  rule: "A: una scelta. B: seleziona i supporti effettivamente utilizzati.",
  prompt: "Nell’ultimo paziente con XLH confermata del periodo, quale estensione della storia familiare hai ricostruito o condiviso con il centro? Indica la più ampia di cui hai conoscenza.",
  type: "family_ab",
  partAOptions: [
    { value: "primo_grado", label: "Genitori, fratelli/sorelle e figli." },
    { value: "secondo_grado", label: "Anche nonni, zii o nipoti (figli dei figli oppure di fratelli/sorelle)." },
    { value: "cugini_rami", label: "Anche cugini o altri rami familiari." },
    { value: "affidata_centro", label: "Ricostruzione affidata al centro: non ne conosco l’estensione." },
    { value: "nessuna_ricostruzione", label: "Nessuna ricostruzione svolta o condivisa." },
    { value: "nessun_paziente", label: "Nessun paziente con XLH confermata valutato nel periodo.", disablesPartB: true },
    { value: "non_ricordo", label: "Non ricordo." }
  ],
  partBLabel: "B. Supporti utilizzati (non compilare se non hai avuto un paziente pertinente):",
  partBOptions: [
    { value: "pedigree", label: "Pedigree cartaceo/digitale" },
    { value: "scheda", label: "Scheda strutturata / checklist" },
    { value: "raccordo_genetica", label: "Raccordo con centro / genetica clinica" },
    { value: "altro", label: "Altro", hasOtherInput: true, otherPlaceholder: "Specifica supporto..." },
    { value: "nessun_supporto", label: "Nessun supporto strutturato", exclusive: true },
    { value: "non_ricordo", label: "Non ricordo", exclusive: true }
  ],
  note: "In B le ultime due opzioni sono esclusive. La storia familiare ricostruita è distinta dall’indicazione a valutare i parenti, mirata al rischio di trasmissione."
});

const SHARED_Q12_IMPEGNO = (section) => ({
  id: "q12",
  num: "12",
  section,
  title: "Un impegno che renda più solido il percorso del paziente",
  rule: "Un solo obiettivo circoscritto; campi aperti.",
  prompt: "Quale modifica su red flags, referral o continuità intendi introdurre o consolidare nei 90 giorni dopo la conclusione formativa? Definisci un impegno osservabile.",
  type: "commitment_90d",
  fields: [
    { key: "azione", label: "Azione e situazione clinica in cui applicarla", placeholder: "Es. integrare la valutazione della fosfatemia per età nei casi di incurvamento degli arti..." },
    { key: "interlocutore", label: "Interlocutore o risorsa da coinvolgere", placeholder: "Es. referente endocrinologia pediatrica o team multidisciplinare territoriale..." },
    { key: "termine_traccia", label: "Termine e traccia concreta con cui verificarne l’attuazione", placeholder: "Es. entro 60 giorni, scheda di invio strutturata o contatto registrato..." }
  ],
  alternatives: [
    { value: "gia_consolidate", label: "Non individuo una nuova azione: le pratiche pertinenti sono già consolidate." },
    { value: "non_definito", label: "Non ho ancora definito un impegno." }
  ],
  note: "Opzioni alternative ai campi aperti. L’impegno è prospettico, non un’attività già attuata."
});

const SURVEYS_CATALOG = {
  "0103": {
    key: "0103",
    unitId: "01:03:00",
    moduleId: 1,
    moduleLabel: "Tappa 01 · L'Importanza del Fosfato",
    faculty: "Dott. Danilo Fintini",
    badge: "SURVEY BASELINE · MODULO 01.03",
    title: "Posizionamento iniziale",
    subtitle: "Dall’esperienza clinica alla mappa delle competenze territoriali",
    metaLine: "12 DOMANDE · RICOGNIZIONE CONOSCITIVA ED ESPERIENZIALE · RISPOSTE ANONIME",
    introSalutation: "Caro Collega,",
    introParagraphs: [
      "L’XLH può affacciarsi in ambulatori diversi e in fasi diverse della vita: una traiettoria di crescita, una storia odontoiatrica, un problema osteoarticolare possono aprire percorsi di approfondimento differenti. Mettere in relazione queste osservazioni e renderne praticabile il raccordo specialistico è il terreno di lavoro di RADAR XLH.",
      "Le tre survey raccolgono il patrimonio di esperienza dei partecipanti per descrivere lo stato dell’arte, far emergere competenze e servizi riconosciuti sul territorio e comprendere come si accede alla valutazione e alla continuità di cura. Le segnalazioni costituiscono una base per il confronto con le strutture e per la successiva verifica dei riferimenti e delle modalità operative.",
      "Questa prima rilevazione mette a fuoco come nasce il sospetto clinico e quali risorse lo accompagnano. Il tuo contributo può rendere visibili collegamenti già efficaci, informazioni che faticano a circolare e bisogni ancora senza un raccordo chiaro: elementi utili a costruire una mappa condivisa e a orientare servizi e formazione verso l’assistenza alla persona."
    ],
    howToAnswer: "Per rispondere: considera i 12 mesi precedenti l’avvio del progetto. Riferisci quanto conosci o hai potuto osservare, utilizzando le opzioni dedicate quando manca un’esperienza pertinente. Evita nomi, date, recapiti e dettagli che rendano riconoscibili pazienti, familiari o colleghi.",
    closingThanks: "Grazie per aver contribuito alla ricognizione iniziale RADAR XLH. Le tue risposte anonime aiuteranno a costruire una mappa condivisa delle competenze e dei bisogni territoriali.",
    closingUsage: "Uso dei risultati: descrizione aggregata delle esperienze cliniche e dei riferimenti territoriali. Non è previsto alcun punteggio individuale.",
    questions: [
      SHARED_Q01,
      SHARED_Q02("Il sospetto nasce dall’osservazione clinica"),
      SHARED_Q03("Il sospetto nasce dall’osservazione clinica"),
      SHARED_Q04_REDFLAGS("Il sospetto nasce dall’osservazione clinica"),
      SHARED_Q05("Informazioni cliniche e servizi a cui dare un riferimento"),
      SHARED_Q06("Informazioni cliniche e servizi a cui dare un riferimento"),
      SHARED_Q07("Il referral come processo clinico e organizzativo"),
      SHARED_Q08_FATTORI("Il referral come processo clinico e organizzativo"),
      SHARED_Q09("Il referral come processo clinico e organizzativo"),
      SHARED_Q10_FAMIGLIA("Famiglia, qualità dei collegamenti e priorità di sviluppo"),
      {
        id: "q11",
        num: "11",
        section: "Famiglia, qualità dei collegamenti e priorità di sviluppo",
        title: "Le priorità per rendere il network più utile al paziente",
        rule: "Graduatoria breve — Una o due priorità, su righe diverse.",
        prompt: "Quali interventi sarebbero più utili nel tuo territorio? Una scelta per colonna; la seconda è facoltativa.",
        type: "priority_rank",
        rowHeader: "Intervento sul percorso",
        columns: ["Priorità 1", "Priorità 2"],
        rows: [
          { key: "criteri_redflags", label: "Condividere criteri e informazioni per riconoscere e documentare le red flags." },
          { key: "referenti_accesso", label: "Rendere identificabili referenti, competenze per età e modalità di accesso." },
          { key: "confronto_discipline", label: "Attivare il confronto tra discipline prima o durante l’approfondimento." },
          { key: "restituzione_followup", label: "Concordare restituzione dell’esito e responsabilità del follow-up." },
          { key: "genetica_familiare", label: "Collegare centro, genetica clinica e valutazione familiare." },
          { key: "transizione", label: "Definire il raccordo nella transizione o nella ripresa dei controlli." }
        ],
        bypassOption: {
          value: "nessuna_priorita",
          label: "Non individuo una priorità ulteriore (non compilare la graduatoria)."
        }
      },
      SHARED_Q12_IMPEGNO("Famiglia, qualità dei collegamenti e priorità di sviluppo")
    ]
  },

  "0304": {
    key: "0304",
    unitId: "03:04:00",
    moduleId: 3,
    moduleLabel: "Tappa 03 · Identificare il Paziente",
    faculty: "Prof.ssa Anna Grandone / Prof.ssa Gemma Marcucci",
    badge: "SURVEY INTERMEDIA · MODULO 03.04",
    title: "Ricognizione intermedia",
    subtitle: "Ragionamento clinico, esperienze di referral e bisogni emergenti",
    metaLine: "12 DOMANDE · RICOGNIZIONE CONOSCITIVA ED ESPERIENZIALE · RISPOSTE ANONIME",
    introSalutation: "Caro Collega,",
    introParagraphs: [
      "Un network prende forma quando le osservazioni cliniche circolano e il paziente trova un passaggio riconoscibile tra professionisti e servizi. A metà di RADAR XLH, il tuo punto di osservazione è essenziale per comprendere come le red flags entrano nel ragionamento clinico e come il sospetto incontra le competenze disponibili sul territorio.",
      "Questa survey approfondisce episodi, informazioni accessibili e passaggi organizzativi sperimentati durante il percorso. Vogliamo conoscere dove il raccordo funziona, quali incertezze richiedono confronto e quali bisogni cambiano dall’età pediatrica all’età adulta. La mappatura dei servizi indicati dai partecipanti sarà una ricognizione da approfondire con le strutture, non una certificazione della loro operatività.",
      "Condividere un passaggio rimasto aperto, un collegamento utile o una risorsa difficile da raggiungere dà contenuto alla costruzione del network. Le indicazioni aggregate offriranno una base per individuare priorità organizzative, rendere più pertinenti gli approfondimenti della parte restante e progettare un’assistenza capace di tenere insieme i diversi bisogni del paziente."
    ],
    howToAnswer: "Per rispondere: considera il periodo dall’avvio della formazione RADAR XLH alla compilazione di oggi. Riferisci quanto conosci o hai potuto osservare, utilizzando le opzioni dedicate quando manca un’esperienza pertinente. Evita nomi, date, recapiti e dettagli che rendano riconoscibili pazienti, familiari o colleghi.",
    closingThanks: "Grazie: i contributi aggregati aiuteranno a individuare temi di confronto e priorità per la parte restante del progetto.",
    closingUsage: "Uso dei risultati: ricognizione aggregata delle esperienze di ragionamento clinico, referral e bisogni emergenti nel percorso formativo.",
    questions: [
      SHARED_Q01,
      SHARED_Q02("Le red flags nel ragionamento e nell’esperienza"),
      SHARED_Q03("Le red flags nel ragionamento e nell’esperienza"),
      {
        id: "q04",
        num: "04",
        section: "Le red flags nel ragionamento e nell’esperienza",
        title: "Il nodo clinico che ha richiesto maggiore confronto",
        rule: "Scelta multipla — Fino a 2; le ultime tre opzioni sono esclusive.",
        prompt: "Negli inquadramenti pertinenti svolti nel periodo, quali passaggi hanno richiesto più confronto o approfondimento? Riferisciti al problema effettivamente incontrato, senza ricostruire un caso ipotetico.",
        type: "multi_select_capped",
        maxSelect: 2,
        options: [
          { value: "significato_unitario", label: "Attribuire un significato unitario a manifestazioni scheletriche, dentali e funzionali." },
          { value: "interpretare_fosfatemia", label: "Interpretare fosfatemia, andamento dei valori e riferimenti per età." },
          { value: "perdita_renale", label: "Comprendere il significato di una possibile perdita renale di fosfato." },
          { value: "distinguere_ereditaria", label: "Distinguere una possibile forma ereditaria da altre cause di ipofosfatemia." },
          { value: "familiarita_incompleta", label: "Interpretare una familiarità poco evidente o una storia clinica incompleta." },
          { value: "momento_interlocutore", label: "Individuare il momento e l’interlocutore per il confronto specialistico." },
          { value: "altro", label: "Altro", hasOtherInput: true, otherPlaceholder: "Specifica altro nodo clinico..." },
          { value: "nessun_nodo", label: "Nessun nodo da approfondire", exclusive: true },
          { value: "nessuna_esperienza", label: "Nessuna esperienza nel periodo", exclusive: true },
          { value: "non_ricordo", label: "Non ricordo", exclusive: true }
        ]
      },
      SHARED_Q05("Dati disponibili e riconoscibilità delle competenze"),
      SHARED_Q06("Dati disponibili e riconoscibilità delle competenze"),
      SHARED_Q07("Il referral sperimentato: scelta, attriti e restituzione"),
      {
        id: "q08",
        num: "08",
        section: "Il referral sperimentato: scelta, attriti e restituzione",
        title: "Gli attriti emersi nel percorso effettivo",
        rule: "Scelta multipla — Fino a 2; le ultime tre opzioni sono esclusive.",
        prompt: "Nell’invio della domanda 7, quali elementi hanno reso più difficile il passaggio dal sospetto alla valutazione specialistica?",
        type: "multi_select_capped",
        maxSelect: 2,
        options: [
          { value: "individuare_competenza", label: "Individuare la competenza specialistica coerente con età e quesito." },
          { value: "chiarire_criteri", label: "Chiarire criteri, modalità di accesso o documentazione richiesta." },
          { value: "tempi_utili", label: "Ottenere un contatto o una valutazione nei tempi utili al percorso." },
          { value: "ricomporre_info", label: "Ricomporre informazioni distribuite tra specialisti e strutture." },
          { value: "restituzione_followup", label: "Concordare la restituzione dell’esito e la responsabilità del follow-up." },
          { value: "altro", label: "Altro", hasOtherInput: true, otherPlaceholder: "Specifica altro attrito..." },
          { value: "nessuna_difficolta", label: "Non ho incontrato difficoltà rilevanti.", exclusive: true },
          { value: "nessun_invio", label: "Nessun invio pertinente nel periodo.", exclusive: true },
          { value: "non_ricordo", label: "Non ricordo abbastanza per rispondere.", exclusive: true }
        ]
      },
      SHARED_Q09("Il referral sperimentato: scelta, attriti e restituzione"),
      SHARED_Q10_FAMIGLIA("Il ciclo di vita e le indicazioni per la parte restante"),
      {
        id: "q11",
        num: "11",
        section: "Il ciclo di vita e le indicazioni per la parte restante",
        title: "Quando i bisogni della persona richiedono un nuovo raccordo",
        rule: "Scelta multipla — Fino a 2; le ultime tre opzioni sono esclusive.",
        prompt: "Nelle esperienze del periodo, quali bisogni hanno richiesto il coinvolgimento di altri servizi o una ridefinizione del percorso assistenziale? Considera anche persone già diagnosticate.",
        type: "multi_select_capped",
        maxSelect: 2,
        options: [
          { value: "crescita_pediatrica", label: "Crescita, allineamento degli arti o sviluppo motorio in età pediatrica." },
          { value: "dolore_adulto", label: "Dolore, mobilità, affaticamento o limitazioni delle attività quotidiane in età adulta." },
          { value: "problemi_dentali", label: "Problemi dentali ricorrenti o necessità di raccordo con l’odontoiatria." },
          { value: "transizione_controlli", label: "Passaggio ai servizi dell’adulto o riattivazione di controlli interrotti." },
          { value: "esigenze_familiari", label: "Nuove esigenze familiari o individuazione di parenti da orientare alla valutazione." },
          { value: "difficolta_accesso", label: "Difficoltà di accesso o continuità che hanno modificato il percorso previsto." },
          { value: "altro", label: "Altro", hasOtherInput: true, otherPlaceholder: "Specifica altro bisogno..." },
          { value: "nessun_raccordo", label: "Nessun nuovo raccordo necessario", exclusive: true },
          { value: "nessuna_esperienza", label: "Nessuna esperienza nel periodo", exclusive: true },
          { value: "non_ricordo", label: "Non ricordo", exclusive: true }
        ]
      },
      {
        id: "q12",
        num: "12",
        section: "Il ciclo di vita e le indicazioni per la parte restante",
        title: "Una criticità o una risorsa da portare al lavoro comune",
        rule: "Campo aperto — Un passaggio concreto.",
        prompt: "Quale passaggio clinico od organizzativo, emerso durante il progetto, merita ora un approfondimento? Descrivi ciò che era disponibile, ciò che mancava e il confronto, lo strumento o il servizio che potrebbe aiutare. Se non hai episodi diretti, indica una priorità professionale e dichiaralo.",
        type: "open_with_bypass",
        placeholder: "Descrivi il passaggio clinico od organizzativo (senza dati identificativi)...",
        bypassOption: {
          value: "nessun_elemento",
          label: "Non ho elementi ulteriori da segnalare."
        }
      }
    ]
  },

  "0704": {
    key: "0704",
    unitId: "07:04:00",
    moduleId: 7,
    moduleLabel: "Tappa 07 · Vivere con l'XLH",
    faculty: "Prof.ssa Sabrina Corbetta",
    badge: "SURVEY FINALE · MODULO 07.04",
    title: "Bilancio finale e impegno alla pratica",
    subtitle: "Riconoscibilità dei servizi, continuità del percorso e cambiamenti sperimentati",
    metaLine: "12 DOMANDE · RICOGNIZIONE CONOSCITIVA ED ESPERIENZIALE · RISPOSTE ANONIME",
    introSalutation: "Caro Collega,",
    introParagraphs: [
      "La conclusione di RADAR XLH è il momento per ricomporre ciò che il percorso ha fatto emergere: i segnali che richiamano l’attenzione, i riferimenti riconoscibili sul territorio e i collegamenti che i professionisti hanno potuto attivare. Il valore della ricognizione sta nella possibilità di trasformare esperienze distribuite in una base condivisa per il lavoro del network.",
      "Questa survey raccoglie episodi e pratiche già sperimentate, utilità percepita e bisogni ancora aperti. Le risposte aggregate contribuiranno a descrivere lo stato dei percorsi e a individuare dove approfondire la verifica di competenze, accesso ai servizi e restituzione degli esiti. Le priorità emerse potranno orientare strumenti, raccordi e servizi più coerenti con la vita della persona con XLH.",
      "Il tuo contributo finale collega il bilancio del progetto a un impegno concreto. La rilevazione avviene subito a fine formazione: distingui quanto hai già potuto osservare dopo la fruizione dei contenuti da ciò che intendi attuare nei prossimi 90 giorni. Entrambi sono utili per progettare il seguito, ma esprimono livelli di evidenza diversi."
    ],
    howToAnswer: "Per rispondere: considera il periodo dalla prima fruizione dei contenuti RADAR XLH pertinenti alla tua pratica fino a oggi. Riferisci quanto conosci o hai potuto osservare, utilizzando le opzioni dedicate quando manca un’esperienza pertinente. Evita nomi, date, recapiti e dettagli che rendano riconoscibili pazienti, familiari o colleghi.",
    closingThanks: "Grazie per aver contribuito a una ricognizione condivisa delle esperienze e delle risorse del network RADAR XLH.",
    closingUsage: "Uso dei risultati: descrizione aggregata di esperienze e cambiamenti percepiti. Periodi osservati diversi e occasioni cliniche vanno considerati nell’interpretazione; nessun confronto individuale abbinato, punteggio di competenza o esito post-corso a distanza è previsto.",
    questions: [
      SHARED_Q01,
      SHARED_Q02("Dall’apprendimento alle osservazioni della pratica"),
      SHARED_Q03("Dall’apprendimento alle osservazioni della pratica"),
      SHARED_Q04_REDFLAGS("Dall’apprendimento alle osservazioni della pratica"),
      SHARED_Q05("La base clinica dell’invio e la mappa attuale dei servizi"),
      SHARED_Q06("La base clinica dell’invio e la mappa attuale dei servizi"),
      SHARED_Q07("Il percorso di referral: interlocutori e continuità"),
      SHARED_Q08_FATTORI("Il percorso di referral: interlocutori e continuità"),
      SHARED_Q09("Il percorso di referral: interlocutori e continuità"),
      {
        id: "q10",
        num: "10",
        section: "Che cosa hai potuto rendere più strutturato",
        title: "Le pratiche già sperimentate nel tuo contesto",
        rule: "Una risposta per riga; traccia concreta facoltativa.",
        prompt: "Dopo la fruizione dei contenuti pertinenti, quale situazione descrive ciascuna pratica? Riferisciti a cambiamenti o conferme che hai potuto osservare, distinguendoli dalle intenzioni.",
        type: "matrix_radio",
        rowHeader: "Pratica",
        columns: ["Già presente, invariata", "Introdotta nel percorso", "Presente, rafforzata", "Non ancora attuata", "N.A."],
        rows: [
          { key: "doc_redflags", label: "Documentare la relazione tra red flags di domini clinici diversi." },
          { key: "reg_riferimento", label: "Registrare un riferimento XLH e una modalità concreta di accesso." },
          { key: "info_quesito", label: "Preparare o condividere le informazioni che sostengono il quesito di invio." },
          { key: "concordare_esito", label: "Concordare chi riceve l’esito e come avviene il confronto tra professionisti." },
          { key: "ricostruzione_fam", label: "Contribuire alla ricostruzione familiare e alla valutazione mirata dei parenti." },
          { key: "responsabilita_followup", label: "Esplicitare responsabilità e raccordi nel follow-up o nel passaggio pediatrico-adulto." }
        ],
        optionalTextarea: {
          label: "Traccia organizzativa concreta (facoltativa — non riportare dati di pazienti):",
          placeholder: "Se hai introdotto o rafforzato una pratica, descrivi una traccia concreta: es. scheda condivisa, riferimento registrato, modalità di restituzione concordata..."
        },
        note: "N.A. = nessuna occasione pertinente o attività fuori dal tuo ruolo. «Rafforzata» indica una pratica resa più sistematica o strutturata. Le risposte sono dichiarazioni del partecipante, non osservazioni indipendenti."
      },
      {
        id: "q11",
        num: "11",
        section: "Valore del percorso e impegno successivo",
        title: "Il contributo percepito del progetto e ciò che resta da migliorare",
        rule: "A: una scelta. B: una risposta per riga. Commento facoltativo.",
        prompt: "A. Rispetto a prima di RADAR XLH, come descrivi oggi la tua capacità di mettere in relazione le red flags e attivare un raccordo specialistico pertinente?",
        type: "final_eval_ab",
        partAOptions: [
          { value: "inferiore", label: "Inferiore" },
          { value: "invariata", label: "Invariata" },
          { value: "moderatamente_migliorata", label: "Moderatamente migliorata" },
          { value: "molto_migliorata", label: "Molto migliorata" },
          { value: "non_valutabile", label: "Non sono in grado di valutarla" }
        ],
        partBLabel: "B. Quanto il progetto ti è stato utile nei seguenti ambiti?",
        partBScaleNote: "1 = Per nulla · 2 = Poco · 3 = Moderatamente · 4 = Molto · 5 = Del tutto · N.V. = Non valutabile",
        partBColumns: ["1", "2", "3", "4", "5", "N.V."],
        partBRows: [
          { key: "integrare_osservazioni", label: "Integrare osservazioni cliniche di specialità diverse nella lettura delle red flags." },
          { key: "riconoscere_competenze", label: "Riconoscere competenze, riferimenti e modalità di accesso sul territorio." },
          { key: "impatto_qol", label: "Comprendere l’impatto dell’XLH su funzione, autonomia e qualità di vita nelle diverse età." },
          { key: "mappatura_familiare", label: "Contribuire alla mappatura familiare e alla valutazione dei parenti a rischio." },
          { key: "concordare_continuita", label: "Concordare la continuità tra professionisti e servizi." }
        ],
        commentLabel: "Quale modifica a contenuti, strumenti o organizzazione dei raccordi renderebbe il percorso più utile? (proposta facoltativa)",
        commentPlaceholder: "Inserisci un suggerimento sintetico per migliorare contenuti o strumenti..."
      },
      SHARED_Q12_IMPEGNO("Valore del percorso e impegno successivo")
    ]
  }
};
