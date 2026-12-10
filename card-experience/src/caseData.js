/**
 * RADAR XLH — Oltre la fine della crescita
 * Modello dati versionato (privo di dipendenze dalla grafica)
 * Testi fedeli alla Guida di progetto RADAR XLH e al documento clinico di passaggio.
 */

export const CASE_VERSION = '1.0.0';

export const FLOW_SEQUENCE = [
  'START',
  'D1',
  'D2',
  'I1',
  'D3',
  'I2',
  'D4',
  'I3',
  'F4',
  'D5',
  'DEBRIEF'
];

export const CHAPTERS = [
  { id: 'C01', number: '01', shortTitle: 'Esordio', fullTitle: 'Esordio e prima risposta', nodes: ['D1'] },
  { id: 'C02', number: '02', shortTitle: 'Passaggio', fullTitle: 'Il passaggio di cura', nodes: ['D2', 'I1'] },
  { id: 'C03', number: '03', shortTitle: 'Ricaduta', fullTitle: 'La ricaduta e il dossier incompleto', nodes: ['D3', 'I2'] },
  { id: 'C04', number: '04', shortTitle: 'Dolore focale', fullTitle: 'Il dolore non è più lo stesso', nodes: ['D4', 'I3', 'F4'] },
  { id: 'C05', number: '05', shortTitle: 'Rivalutazione', fullTitle: 'Misurare il beneficio', nodes: ['D5', 'DEBRIEF'] }
];

export const CASE_META = {
  brand: 'RADAR XLH',
  title: 'Oltre la fine della crescita',
  experienceLabel: 'Esperienza di apprendimento',
  experienceTitle: 'Card Experience',
  taglinePrimary: 'Apri una scena. Decidi. Gira la card.',
  taglineSecondary: 'Il referto arriva quando il racconto lo consente.',
  introText:
    'A 11 anni il miglioramento cambia ciò che la ragazza riesce a fare. Quando finisce la crescita, cambia chi la segue, non la necessità di leggere ciò che accade nel tempo. Il discente ha il compito di tenere insieme questi due passaggi.',
  roleStatement:
    'Questo è un sistema di auto-valutazione: devi capire quali segnali leggere insieme, chi coinvolgere e quando chiudere un passaggio di cura.',
  summaryStats: '5 capitoli · 8 snodi · 3 imprevisti · 3 vantaggi · 6 obiettivi formativi',
  modes: {
    guided: {
      id: 'guided',
      label: 'Guidata',
      duration: '12–15 min indicativi',
      description:
        'Una domanda di orientamento per snodo, ad esempio «Quali informazioni ti servono per confrontare due momenti del caso?». Avviso esplicito quando compare un imprevisto. I vantaggi riportano anche il nome della scena in cui usarli.'
    },
    autonomous: {
      id: 'autonomous',
      label: 'Autonoma',
      duration: '10–12 min indicativi',
      description:
        'Stesso grafo, stessi obiettivi e stesse alternative; niente domanda guida. Il vantaggio ha titolo e descrizione, ma è il discente a individuarne il momento d’uso. Nessun timer, costo di attesa o punteggio aggiuntivo.'
    }
  }
};

export const OBJECTIVES = {
  G1: {
    id: 'G1',
    name: 'Quadro confrontabile',
    description: 'Collegare dato biochimico, referto e funzione a D1.',
    nodes: ['D1']
  },
  G2: {
    id: 'G2',
    name: 'Piano di passaggio',
    description: 'Definire un piano ponte e una responsabilità fino alla ricezione a D2.',
    nodes: ['D2', 'I1']
  },
  G3: {
    id: 'G3',
    name: 'Referente confermato',
    description: 'Verificare chi segue la ragazza dopo il rinvio a I1.',
    nodes: ['I1']
  },
  G4: {
    id: 'G4',
    name: 'Ricaduta riconosciuta e comunicata',
    description: 'Leggere la traiettoria a D3 e trasmettere il quadro completo a I2.',
    nodes: ['D3', 'I2']
  },
  G5: {
    id: 'G5',
    name: 'Priorità clinica motivata',
    description: 'Riconoscere il dolore focale nuovo a D4 e renderlo esplicito al team a I3.',
    nodes: ['D4', 'I3']
  },
  G6: {
    id: 'G6',
    name: 'Beneficio verificabile',
    description: 'Valutare insieme biochimica, dolore e funzione senza presumere la guarigione della lesione a D5.',
    nodes: ['D5']
  }
};

export const ADVANTAGES = {
  A1: {
    id: 'A1',
    name: 'Quadro comparativo',
    cardText:
      'Hai raccolto i dati prima e dopo la prima risposta. Potrai richiamarli se il riepilogo arriverà incompleto.',
    unlockedAt: 'D1',
    usableAtNode: 'I2',
    usableAtOption: 'A',
    usableSceneLabel: 'Capitolo 03 · I2 — Imprevisto 2',
    useActionLabel: 'Usa il quadro comparativo',
    workAvoided:
      'Ha precompilato il riepilogo con i soli elementi già emersi a D1 e D3 (evidenza biochimica, funzione, WOMAC del caso e confronto temporale), evitando la ricomposizione manuale.'
  },
  A2: {
    id: 'A2',
    name: 'Referente già concordato',
    cardText:
      'Hai concordato un referente provvisorio tra i due servizi. Potrai aprire la scheda del passaggio se la prima visita viene rinviata.',
    unlockedAt: 'D2',
    usableAtNode: 'I1',
    usableAtOption: 'A',
    usableSceneLabel: 'Capitolo 02 · I1 — Imprevisto 1',
    useActionLabel: 'Usa il contatto già concordato',
    workAvoided:
      'Ha aperto la scheda del passaggio già concordata a D2 per la conferma diretta, evitando di individuare ex novo il referente ponte.'
  },
  A3: {
    id: 'A3',
    name: 'Segnalazione motivata',
    cardText:
      'Hai preparato la segnalazione del dolore focale nuovo al referente. Potrai riaprirla se il servizio chiederà di chiarire il motivo della richiesta.',
    unlockedAt: 'D4',
    usableAtNode: 'I3',
    usableAtOption: 'A',
    usableSceneLabel: 'Capitolo 04 · I3 — Imprevisto 3',
    useActionLabel: 'Riusa la segnalazione',
    workAvoided:
      'Ha riaperto il messaggio già preparato a D4, evitando di ricompilare a mano il cambiamento clinico e il destinatario.'
  }
};

export const GLOSSARY = [
  {
    id: 'fosfatemia',
    term: 'Fosfatemia',
    definition:
      'Dato biochimico che esprime il livello di fosfato nel sangue. Nel caso viene letto insieme al quadro radiografico e all’andamento funzionale.',
    unlockedAtNode: 'D1'
  },
  {
    id: 'autonomia',
    term: 'Autonomia / funzione',
    definition:
      'Impatto quotidiano sulla mobilità e sulle attività della ragazza (nel caso: bisogno o abbandono della sedia a rotelle e WOMAC riportato nella fonte). Il WOMAC è un dato narrativo della fonte, non uno strumento pediatrico qui raccomandato.',
    unlockedAtNode: 'D1'
  },
  {
    id: 'pseudofrattura',
    term: 'Pseudofrattura',
    definition:
      'Lesione ossea documentata nel referto del caso (intertrocanterica del femore destro), interpretata nel testo come segno di osteomalacia persistente.',
    unlockedAtNode: 'F4'
  }
];

export const NODES = {
  D1: {
    id: 'D1',
    chapterId: 'C01',
    chapterLabel: 'Capitolo 01 di 05',
    type: 'decision',
    badge: 'Caso',
    codeLabel: 'D1 · Scena e decisione',
    title: 'Esordio e prima risposta',
    sceneText:
      'A 11 anni la ragazza presenta grave ipofosfatemia, rachitismo severo e deformità degli arti inferiori. La funzione è così compromessa che usa la sedia a rotelle. Dopo l’inizio di burosumab, il metabolismo del fosfato si normalizza rapidamente e il quadro radiografico migliora progressivamente. La ragazza lascia la sedia a rotelle. Nel caso, il WOMAC passa da 70 a 20.',
    question: 'Quali dati salvi insieme per il prossimo team?',
    guidedPrompt: 'Quali informazioni ti servono per confrontare due momenti del caso?',
    dossierFact: {
      id: 'fact-d1',
      chapter: '01 Esordio',
      title: '11 anni · Esordio e prima risposta',
      items: [
        'Esordio: grave ipofosfatemia, rachitismo severo, deformità arti inferiori, uso della sedia a rotelle.',
        'Dopo inizio burosumab: normalizzazione rapida del metabolismo del fosfato e progressivo miglioramento radiografico.',
        'Autonomia: la ragazza lascia la sedia a rotelle; WOMAC riportato da 70 a 20.'
      ]
    },
    options: [
      {
        id: 'A',
        label: 'Salvo referti biochimici e radiografici, senza annotare come è cambiata l’autonomia.',
        consequence: 'La risposta strumentale è documentata, quella funzionale resta da ricostruire.',
        objectiveTag: { id: 'G1', status: 'not_achieved', label: 'G1 · Non raggiunto' }
      },
      {
        id: 'B',
        label:
          'Registro insieme fosfato, andamento radiografico, perdita del bisogno della sedia a rotelle e WOMAC riportato.',
        consequence: 'Il team ha ora un quadro confrontabile, non solo un valore.',
        objectiveTag: { id: 'G1', status: 'achieved', label: 'G1 · Raggiunto' },
        unlocksAdvantage: 'A1'
      },
      {
        id: 'C',
        label:
          'Registro l’autonomia recuperata e il WOMAC, lasciando al team successivo il confronto con gli esami.',
        consequence:
          'L’impatto quotidiano è leggibile, ma il fascicolo non permette di confrontarlo con la risposta biochimica e radiografica.',
        objectiveTag: { id: 'G1', status: 'not_achieved', label: 'G1 · Non raggiunto' }
      }
    ],
    nextNode: 'D2'
  },

  D2: {
    id: 'D2',
    chapterId: 'C02',
    chapterLabel: 'Capitolo 02 di 05',
    type: 'decision',
    badge: 'Caso',
    codeLabel: 'D2 · Decisione',
    title: 'Il passaggio di cura',
    sceneText:
      'A 17 anni, raggiunta la maturità scheletrica, nel caso la terapia viene sospesa. Il servizio pediatrico si prepara a trasferire la presa in carico. Il tuo compito non è confermare o contestare la sospensione: è fare in modo che il passaggio sia seguito.',
    question: 'Come imposti il trasferimento della presa in carico?',
    guidedPrompt:
      'Come garantisci una responsabilità chiara anche nel tempo che separa il servizio pediatrico dalla prima visita adulta?',
    dossierFact: {
      id: 'fact-d2',
      chapter: '02 Passaggio',
      title: '17 anni · Maturità scheletrica e sospensione',
      items: [
        'Raggiunta la maturità scheletrica a 17 anni, nel caso la terapia viene sospesa.',
        'Il servizio pediatrico avvia il trasferimento della presa in carico al servizio adulto.'
      ]
    },
    options: [
      {
        id: 'A',
        label:
          'Chiedo ai due servizi di concordare un referente provvisorio, il passaggio al team adulto e come comunicare il piano alla ragazza e alla famiglia.',
        consequence: 'Il passaggio ha un responsabile anche prima della prima visita adulta.',
        objectiveTag: { id: 'G2', status: 'achieved', label: 'G2 · Raggiunto' },
        unlocksAdvantage: 'A2'
      },
      {
        id: 'B',
        label:
          'Invio la documentazione completa, lasciando che il servizio adulto definisca il piano alla prima visita.',
        consequence: 'La storia è stata trasferita, non la responsabilità nel frattempo.',
        objectiveTag: { id: 'G2', status: 'not_achieved', label: 'G2 · Non raggiunto' }
      }
    ],
    nextNode: 'I1'
  },

  I1: {
    id: 'I1',
    chapterId: 'C02',
    chapterLabel: 'Capitolo 02 di 05',
    type: 'disruption',
    badge: 'Imprevisto simulato',
    codeLabel: 'I1 · Imprevisto 1',
    title: 'La prima visita viene rinviata',
    sceneText: 'La prima visita viene rinviata. La ragazza non sa chi chiamare durante l’attesa.',
    question: 'Come gestisci l’intervallo fino alla nuova convocazione?',
    guidedPrompt:
      'Avviso imprevisto: la prima visita è rinviata. Come eviti che la ragazza resti senza un riferimento durante l’attesa?',
    advantageSlot: 'A2',
    manualSteps: {
      forOption: 'A',
      title: 'Passaggi manuali equivalenti (senza vantaggio A2)',
      description: 'Completa entrambi i passaggi prima di confermare la scelta:',
      items: [
        { id: 'identify_bridge', label: 'Individua il referente ponte tra servizio pediatrico e adulto' },
        { id: 'confirm_communicate', label: 'Conferma e comunica il riferimento alla ragazza (nessun recapito reale)' }
      ]
    },
    advantagePreview: {
      title: 'Scheda del passaggio (Vantaggio A2 · Referente già concordato)',
      lines: [
        'Referente provvisorio già concordato tra servizio pediatrico e team adulto a D2.',
        'Conferma diretta pronta per l’azione selezionata (nessun recapito reale).'
      ]
    },
    dossierFact: {
      id: 'fact-i1',
      chapter: '02 Passaggio',
      title: 'Imprevisto simulato · Rinvio prima visita',
      items: [
        'Simulazione didattica: la prima visita viene rinviata e la ragazza non sa chi chiamare durante l’attesa.'
      ]
    },
    options: [
      {
        id: 'A',
        label:
          'Confermo con entrambi i servizi il referente fino alla visita e comunico il contatto alla ragazza.',
        consequence: 'Il rinvio non lascia più un intervallo senza riferimento.',
        objectiveTag: { id: 'G3', status: 'achieved', label: 'G3 · Raggiunto' }
      },
      {
        id: 'B',
        label:
          'Prendo nota della nuova convocazione e chiedo alla famiglia di richiamare se ha bisogno.',
        consequence: 'La convocazione è stata gestita, ma manca ancora chi risponde nel frattempo.',
        objectiveTag: { id: 'G3', status: 'not_achieved', label: 'G3 · Non raggiunto' }
      }
    ],
    nextNode: 'D3'
  },

  D3: {
    id: 'D3',
    chapterId: 'C03',
    chapterLabel: 'Capitolo 03 di 05',
    type: 'decision',
    badge: 'Caso',
    codeLabel: 'D3 · Decisione',
    title: 'La ricaduta e il dossier incompleto',
    sceneText:
      'Pochi mesi dopo la sospensione ricompaiono ipofosfatemia e ridotto riassorbimento tubulare del fosfato. Peggiorano dolore, funzione fisica e qualità di vita. Il WOMAC riportato passa da 20 a 55.',
    question: 'Come trasmetti al team questo peggioramento?',
    guidedPrompt:
      'Quali segnali devi tenere insieme per rendere leggibile la traiettoria di ricaduta?',
    dossierFact: {
      id: 'fact-d3',
      chapter: '03 Ricaduta',
      title: 'Pochi mesi dopo la sospensione · Ricaduta',
      items: [
        'Ricompaiono ipofosfatemia e ridotto riassorbimento tubulare del fosfato.',
        'Peggiorano dolore, funzione fisica e qualità di vita.',
        'WOMAC riportato passa da 20 a 55.'
      ]
    },
    options: [
      {
        id: 'A',
        label:
          'Presento insieme andamento biochimico, dolore e autonomia e chiedo al team una rivalutazione.',
        consequence:
          'Il peggioramento è riconosciuto come quadro unitario. Resta da verificare che arrivi completo a chi deve agire.',
        objectiveTag: { id: 'G4', status: 'pending', label: 'G4 · Riconoscimento iniziale (da chiudere a I2)' }
      },
      {
        id: 'B',
        label: 'Invio il referto biochimico e lascio la valutazione funzionale al successivo controllo.',
        consequence: 'Un dato è stato trasmesso, ma il rapporto con dolore e autonomia resta aperto.',
        objectiveTag: { id: 'G4', status: 'pending', label: 'G4 · Riconoscimento incompleto (recuperabile a I2)' }
      }
    ],
    nextNode: 'I2'
  },

  I2: {
    id: 'I2',
    chapterId: 'C03',
    chapterLabel: 'Capitolo 03 di 05',
    type: 'disruption',
    badge: 'Imprevisto simulato',
    codeLabel: 'I2 · Imprevisto 2',
    title: 'Il riepilogo non arriva intero',
    sceneText:
      'Il team ricevente vede l’ultimo referto ma non trova il confronto con i risultati precedenti né l’andamento funzionale.',
    question: 'Come gestisci il dossier incompleto?',
    guidedPrompt:
      'Avviso imprevisto: il team ricevente vede solo l’ultimo referto. Come rendi confrontabile la ricaduta rispetto alla prima risposta?',
    advantageSlot: 'A1',
    manualSteps: {
      forOption: 'A',
      title: 'Ricomposizione manuale del confronto (senza vantaggio A1)',
      description: 'Seleziona gli elementi già emersi a D1 e D3 da includere nel messaggio al team:',
      items: [
        { id: 'biochem', label: 'Evidenza biochimica (normalizzazione a D1 → ricomparsa ipofosfatemia e ridotto riassorbimento a D3)' },
        { id: 'function', label: 'Funzione e dolore (abbandono sedia a rotelle a D1 → peggioramento dolore, funzione e qualità di vita a D3)' },
        { id: 'womac_timeline', label: 'WOMAC del caso e confronto temporale (70 → 20 a D1; 20 → 55 a D3)' }
      ]
    },
    advantagePreview: {
      title: 'Riepilogo precompilato (Vantaggio A1 · Quadro comparativo)',
      lines: [
        'Evidenza biochimica: normalizzazione del fosfato dopo burosumab (D1) → ricomparsa di ipofosfatemia e ridotto riassorbimento tubulare del fosfato dopo sospensione (D3).',
        'Funzione e dolore: abbandono sedia a rotelle (D1) → peggioramento di dolore, funzione fisica e qualità di vita (D3).',
        'WOMAC del caso e confronto temporale: 70 → 20 (D1) → 55 (D3).'
      ]
    },
    dossierFact: {
      id: 'fact-i2',
      chapter: '03 Ricaduta',
      title: 'Imprevisto simulato · Riepilogo incompleto',
      items: [
        'Simulazione didattica: il team ricevente vede solo l’ultimo referto senza il confronto temporale né l’andamento funzionale.'
      ]
    },
    options: [
      {
        id: 'A',
        label:
          'Ricostruisco il confronto con i dati già noti, spiego il peggioramento congiunto, segnalo ciò che manca e verifico la ricezione.',
        consequence: 'Il team riceve un quadro utilizzabile.',
        objectiveTag: { id: 'G4', status: 'achieved', label: 'G4 · Raggiunto / Recuperato' }
      },
      {
        id: 'B',
        label: 'Confermo la trasmissione dell’ultimo referto e rinvio la ricostruzione alla visita.',
        consequence: 'L’informazione disponibile non basta per mettere in relazione i segnali.',
        objectiveTag: { id: 'G4', status: 'not_achieved', label: 'G4 · Non raggiunto' }
      }
    ],
    nextNode: 'D4'
  },

  D4: {
    id: 'D4',
    chapterId: 'C04',
    chapterLabel: 'Capitolo 04 di 05',
    type: 'decision',
    badge: 'Caso',
    codeLabel: 'D4 · Decisione prima del referto',
    title: 'Il dolore non è più lo stesso',
    sceneText:
      'È trascorso un anno dalla sospensione. La ragazza segnala un dolore nuovo, ben localizzato. Questa formulazione è una scena didattica: sede e natura della lesione non sono ancora note.',
    question: 'Come inquadri questo nuovo segnale prima del referto?',
    guidedPrompt:
      'Qual è la differenza tra i sintomi abituali già noti e un dolore nuovo, ben localizzato?',
    dossierFact: {
      id: 'fact-d4',
      chapter: '04 Dolore focale',
      title: 'Un anno dalla sospensione · Segnale focale nuovo',
      items: [
        'La ragazza segnala un dolore nuovo, ben localizzato (scena didattica prima del referto: sede e natura della lesione non ancora note).'
      ]
    },
    options: [
      {
        id: 'A',
        label: 'Considero il dolore parte del peggioramento già noto e mantengo il controllo ordinario.',
        consequence: 'Il cambiamento resta confuso con i sintomi abituali.',
        objectiveTag: { id: 'G5', status: 'pending', label: 'G5 · Priorità iniziale non motivata' }
      },
      {
        id: 'B',
        label:
          'Comunico al referente che il dolore è focale e nuovo e chiedo una valutazione mirata, senza anticipare una diagnosi.',
        consequence: 'Il segnale è riconosciuto, ma il passaggio operativo non è ancora chiuso.',
        objectiveTag: { id: 'G5', status: 'pending', label: 'G5 · Priorità iniziale motivata (da chiudere a I3)' },
        unlocksAdvantage: 'A3'
      }
    ],
    nextNode: 'I3'
  },

  I3: {
    id: 'I3',
    chapterId: 'C04',
    chapterLabel: 'Capitolo 04 di 05',
    type: 'disruption',
    badge: 'Imprevisto simulato',
    codeLabel: 'I3 · Imprevisto 3',
    title: 'Lo slot ordinario è lontano',
    sceneText: 'Lo slot ordinario è lontano. Il servizio chiede di chiarire il motivo della richiesta.',
    question: 'Come rispondi alla richiesta di chiarimento del servizio?',
    guidedPrompt:
      'Avviso imprevisto: il servizio chiede il motivo della richiesta. Quale segnale devi rendere esplicito e a quale interlocutore?',
    advantageSlot: 'A3',
    manualSteps: {
      forOption: 'A',
      title: 'Compilazione manuale della motivazione (senza vantaggio A3)',
      description: 'Indica il cambiamento osservato e il destinatario prima di confermare:',
      items: [
        { id: 'change_focal', label: 'Cambiamento clinico: insorgenza di un dolore focale nuovo, distinto dai disturbi abituali' },
        { id: 'recipient_ref', label: 'Destinatario: referente del servizio per concordare il canale di rivalutazione previsto' }
      ]
    },
    advantagePreview: {
      title: 'Segnalazione pronta da D4 (Vantaggio A3 · Segnalazione motivata)',
      lines: [
        'Messaggio preparato a D4: segnalazione di dolore focale nuovo al referente con richiesta di valutazione mirata, senza anticipare diagnosi.',
        'Non sblocca un appuntamento fittizio, non decide esami e non garantisce prevenzione o guarigione.'
      ]
    },
    dossierFact: {
      id: 'fact-i3',
      chapter: '04 Dolore focale',
      title: 'Imprevisto simulato · Richiesta di chiarimento del servizio',
      items: [
        'Simulazione didattica: lo slot ordinario è lontano e il servizio chiede di chiarire il motivo della richiesta.'
      ]
    },
    options: [
      {
        id: 'A',
        label:
          'Specifico l’insorgenza di un dolore focale nuovo e concordo con il referente il canale di rivalutazione previsto dal servizio.',
        consequence: 'La priorità è motivata e agganciata a un interlocutore.',
        objectiveTag: { id: 'G5', status: 'achieved', label: 'G5 · Raggiunto / Recuperato' }
      },
      {
        id: 'B',
        label: 'Mantengo la richiesta ordinaria, senza separare il nuovo dolore dal disturbo abituale.',
        consequence:
          'La richiesta non dà al team gli elementi per riconoscere il segnale. Nessuna inferenza sull’evoluzione della lesione.',
        objectiveTag: { id: 'G5', status: 'not_achieved', label: 'G5 · Non raggiunto' }
      }
    ],
    nextNode: 'F4'
  },

  F4: {
    id: 'F4',
    chapterId: 'C04',
    chapterLabel: 'Capitolo 04 di 05',
    type: 'report',
    badge: 'Dato del caso',
    codeLabel: 'F4 · Card referto, non valutativa',
    title: 'Referto documentato nel caso',
    triggerLabel: 'Vedi il referto',
    reportText:
      'Nel caso viene documentata una pseudofrattura intertrocanterica del femore destro a un anno dalla sospensione, interpretata nel testo come segno di osteomalacia persistente.',
    continueLabel: 'Passa alla rivalutazione',
    dossierFact: {
      id: 'fact-f4',
      chapter: '04 Dolore focale',
      title: 'Referto · Un anno dalla sospensione',
      items: [
        'Pseudofrattura intertrocanterica del femore destro a un anno dalla sospensione, interpretata nel testo come segno di osteomalacia persistente.'
      ]
    },
    nextNode: 'D5'
  },

  D5: {
    id: 'D5',
    chapterId: 'C05',
    chapterLabel: 'Capitolo 05 di 05',
    type: 'decision',
    badge: 'Caso',
    codeLabel: 'D5 · Decisione conclusiva',
    title: 'Misurare il beneficio',
    sceneText:
      'Nel caso, dopo la ripresa di burosumab, migliorano i parametri biochimici, il dolore e la funzione. Il WOMAC riportato scende a 30. La fonte non documenta la guarigione radiografica della pseudofrattura.',
    question: 'Che cosa porti al prossimo riesame?',
    guidedPrompt:
      'Come documenti i miglioramenti osservati senza attribuire al caso un esito radiografico non documentato?',
    dossierFact: {
      id: 'fact-d5',
      chapter: '05 Rivalutazione',
      title: 'Ripresa della terapia e rivalutazione',
      items: [
        'Dopo la ripresa di burosumab migliorano parametri biochimici, dolore e funzione.',
        'WOMAC riportato scende a 30.',
        'La fonte non documenta la guarigione radiografica della pseudofrattura.'
      ]
    },
    options: [
      {
        id: 'A',
        label:
          'Confronto biochimica, dolore e funzione lungo il caso; tengo distinta la valutazione della lesione e confermo chi segue il controllo.',
        consequence: 'La risposta è leggibile senza confondere miglioramento e guarigione.',
        objectiveTag: { id: 'G6', status: 'achieved', label: 'G6 · Raggiunto' }
      },
      {
        id: 'B',
        label: 'Documento la risposta biochimica e considero chiusa la rivalutazione.',
        consequence:
          'Il dato è favorevole, ma non descrive da solo il beneficio funzionale né l’evoluzione della lesione.',
        objectiveTag: { id: 'G6', status: 'not_achieved', label: 'G6 · Non raggiunto' }
      },
      {
        id: 'C',
        label: 'Uso il miglioramento funzionale per concludere che la lesione è guarita.',
        consequence: 'Il caso documenta il miglioramento, non la guarigione radiografica.',
        objectiveTag: { id: 'G6', status: 'not_achieved', label: 'G6 · Non raggiunto' }
      }
    ],
    nextNode: 'DEBRIEF'
  }
};

export const DEBRIEF_COPY = {
  chapterId: 'C05',
  chapterLabel: 'Capitolo 05 di 05',
  title: 'Le tue decisioni',
  fixedText:
    'Il percorso della paziente è quello documentato nel caso. Le tue scelte mostrano invece come hai protetto la continuità di cura, riconosciuto il peggioramento e comunicato il nuovo segnale al team. Maturità scheletrica e conclusione del percorso pediatrico non dimostrano che l’XLH si sia risolta.',
  closingQuestion:
    'Quale passaggio, oltre all’invio dei documenti, ti consente di dire che la presa in carico è davvero iniziata?'
};
