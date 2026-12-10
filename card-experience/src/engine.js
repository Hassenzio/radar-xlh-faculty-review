/**
 * RADAR XLH — Motore decisionale puro (zero dipendenze DOM / grafica)
 * Implementa stato persistibile, matrice di risoluzione, vantaggi reversibili e debrief.
 */

import {
  CASE_VERSION,
  FLOW_SEQUENCE,
  NODES,
  OBJECTIVES,
  ADVANTAGES,
  GLOSSARY
} from './caseData.js';

export function createInitialState(mode = 'guided') {
  return {
    version: CASE_VERSION,
    mode: mode === 'autonomous' ? 'autonomous' : 'guided',
    currentNode: 'START',
    cardPhase: 'front', // 'front' | 'back' | 'closed' | 'open'
    selectedOption: null,
    preparedAdvantage: null,
    manualChecks: {},
    revealedFacts: [],
    decisions: {},
    objectives: {
      G1: 'pending',
      G2: 'pending',
      G3: 'pending',
      G4: 'pending',
      G5: 'pending',
      G6: 'pending'
    },
    flags: {
      d3Status: null,
      d4Status: null
    },
    advantages: {
      A1: 'unavailable',
      A2: 'unavailable',
      A3: 'unavailable'
    },
    history: []
  };
}

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

function addFactOnce(facts, factId) {
  if (!factId) return facts;
  return facts.includes(factId) ? facts : [...facts, factId];
}

export function startCase(state, mode) {
  const next = createInitialState(mode || state.mode);
  next.currentNode = 'D1';
  next.cardPhase = 'front';
  next.revealedFacts = addFactOnce(next.revealedFacts, NODES.D1.dossierFact.id);
  return next;
}

export function getApplicableAdvantage(state) {
  const node = NODES[state.currentNode];
  if (!node || !node.advantageSlot) return null;
  const advId = node.advantageSlot;
  if (state.advantages[advId] === 'available') {
    return ADVANTAGES[advId];
  }
  return null;
}

export function selectOption(state, optionId) {
  const node = NODES[state.currentNode];
  if (!node || state.cardPhase !== 'front') return state;
  if (!node.options || !node.options.some((o) => o.id === optionId)) return state;

  const next = cloneState(state);
  next.selectedOption = optionId;

  // Cambiando opzione si annulla la preparazione del vantaggio se l'opzione non è quella associata
  if (next.preparedAdvantage) {
    const adv = ADVANTAGES[next.preparedAdvantage];
    if (!adv || adv.usableAtNode !== node.id || adv.usableAtOption !== optionId) {
      next.preparedAdvantage = null;
    }
  }
  return next;
}

export function prepareAdvantage(state, advId) {
  const node = NODES[state.currentNode];
  if (!node || state.cardPhase !== 'front') return state;
  const adv = ADVANTAGES[advId];
  if (!adv || adv.usableAtNode !== node.id) return state;
  if (state.advantages[advId] !== 'available') return state;

  const next = cloneState(state);
  next.preparedAdvantage = advId;
  // Preseleziona l'opzione associata in modo trasparente sul fronte
  next.selectedOption = adv.usableAtOption;
  return next;
}

export function cancelPreparedAdvantage(state) {
  if (!state.preparedAdvantage || state.cardPhase !== 'front') return state;
  const next = cloneState(state);
  next.preparedAdvantage = null;
  return next;
}

export function toggleManualCheck(state, stepId, checked) {
  const node = NODES[state.currentNode];
  if (!node || !node.manualSteps || state.cardPhase !== 'front') return state;
  if (!node.manualSteps.items.some((item) => item.id === stepId)) return state;

  const next = cloneState(state);
  next.manualChecks[stepId] = Boolean(checked);
  return next;
}

export function requiresManualSteps(state) {
  const node = NODES[state.currentNode];
  if (!node || !node.manualSteps) return false;
  if (state.selectedOption !== node.manualSteps.forOption) return false;
  if (state.preparedAdvantage && ADVANTAGES[state.preparedAdvantage]?.usableAtNode === node.id) {
    return false;
  }
  return true;
}

export function canConfirmChoice(state) {
  const node = NODES[state.currentNode];
  if (!node || node.type === 'report' || state.cardPhase !== 'front') return false;
  if (state.decisions[node.id]) return false;
  if (!state.selectedOption) return false;

  if (requiresManualSteps(state)) {
    return node.manualSteps.items.every((item) => Boolean(state.manualChecks[item.id]));
  }
  return true;
}

/**
 * Conferma atomica della scelta sullo snodo corrente.
 * Idempotente: se lo snodo è già stato confermato o non è pronto, restituisce lo stato invariato.
 */
export function confirmChoice(state) {
  if (!canConfirmChoice(state)) return state;

  const node = NODES[state.currentNode];
  const optionId = state.selectedOption;
  const option = node.options.find((o) => o.id === optionId);
  if (!option) return state;

  const next = cloneState(state);
  const outcomes = [];
  let unlockedAdvantage = null;
  let usedAdvantage = null;

  // Consumo vantaggio (solo se preparato E opzione associata confermata)
  if (next.preparedAdvantage) {
    const adv = ADVANTAGES[next.preparedAdvantage];
    if (
      adv &&
      adv.usableAtNode === node.id &&
      adv.usableAtOption === optionId &&
      next.advantages[adv.id] === 'available'
    ) {
      next.advantages[adv.id] = 'used';
      usedAdvantage = adv.id;
    }
  }

  // Matrice di risoluzione (Guida pag. 11)
  switch (node.id) {
    case 'D1': {
      if (optionId === 'B') {
        next.objectives.G1 = 'achieved';
        next.advantages.A1 = 'available';
        unlockedAdvantage = 'A1';
        outcomes.push({ objectiveId: 'G1', status: 'achieved' });
      } else {
        next.objectives.G1 = 'not_achieved';
        outcomes.push({ objectiveId: 'G1', status: 'not_achieved' });
      }
      break;
    }

    case 'D2': {
      if (optionId === 'A') {
        next.objectives.G2 = 'achieved';
        next.advantages.A2 = 'available';
        unlockedAdvantage = 'A2';
        outcomes.push({ objectiveId: 'G2', status: 'achieved' });
      } else {
        next.objectives.G2 = 'not_achieved';
        outcomes.push({ objectiveId: 'G2', status: 'not_achieved' });
      }
      break;
    }

    case 'I1': {
      if (optionId === 'A') {
        next.objectives.G3 = 'achieved';
        outcomes.push({ objectiveId: 'G3', status: 'achieved' });
        if (next.objectives.G2 === 'not_achieved') {
          next.objectives.G2 = 'recovered';
          outcomes.push({ objectiveId: 'G2', status: 'recovered' });
        }
      } else {
        next.objectives.G3 = 'not_achieved';
        outcomes.push({ objectiveId: 'G3', status: 'not_achieved' });
      }
      break;
    }

    case 'D3': {
      if (optionId === 'A') {
        next.flags.d3Status = 'ricaduta_riconosciuta';
        outcomes.push({ objectiveId: 'G4', status: 'pending', note: 'Riconoscimento iniziale registrato; G4 da chiudere a I2.' });
      } else {
        next.flags.d3Status = 'lettura_incompleta';
        outcomes.push({ objectiveId: 'G4', status: 'pending', note: 'Riconoscimento incompleto; possibilità di recupero a I2.' });
      }
      break;
    }

    case 'I2': {
      if (optionId === 'A') {
        const g4Status = next.flags.d3Status === 'ricaduta_riconosciuta' ? 'achieved' : 'recovered';
        next.objectives.G4 = g4Status;
        outcomes.push({ objectiveId: 'G4', status: g4Status });
      } else {
        next.objectives.G4 = 'not_achieved';
        outcomes.push({ objectiveId: 'G4', status: 'not_achieved' });
      }
      break;
    }

    case 'D4': {
      if (optionId === 'B') {
        next.flags.d4Status = 'priorita_motivata';
        next.advantages.A3 = 'available';
        unlockedAdvantage = 'A3';
        outcomes.push({ objectiveId: 'G5', status: 'pending', note: 'Priorità iniziale motivata; G5 da chiudere a I3.' });
      } else {
        next.flags.d4Status = 'priorita_non_motivata';
        outcomes.push({ objectiveId: 'G5', status: 'pending', note: 'Priorità iniziale non motivata; possibilità di recupero a I3.' });
      }
      break;
    }

    case 'I3': {
      if (optionId === 'A') {
        const g5Status = next.flags.d4Status === 'priorita_motivata' ? 'achieved' : 'recovered';
        next.objectives.G5 = g5Status;
        outcomes.push({ objectiveId: 'G5', status: g5Status });
      } else {
        next.objectives.G5 = 'not_achieved';
        outcomes.push({ objectiveId: 'G5', status: 'not_achieved' });
      }
      break;
    }

    case 'D5': {
      if (optionId === 'A') {
        next.objectives.G6 = 'achieved';
        outcomes.push({ objectiveId: 'G6', status: 'achieved' });
      } else {
        next.objectives.G6 = 'not_achieved';
        outcomes.push({ objectiveId: 'G6', status: 'not_achieved' });
      }
      break;
    }

    default:
      return state;
  }

  const actionId = `${node.id}:${optionId}:${next.history.length + 1}`;
  const decisionRecord = {
    actionId,
    nodeId: node.id,
    optionId,
    optionLabel: option.label,
    consequence: option.consequence,
    outcomes,
    unlockedAdvantage,
    usedAdvantage,
    manualConfirmed: requiresManualSteps(state)
  };

  next.decisions[node.id] = decisionRecord;
  next.history.push(decisionRecord);
  next.cardPhase = 'back';
  next.preparedAdvantage = null;
  next.manualChecks = {};

  return next;
}

export function openReportF4(state) {
  if (state.currentNode !== 'F4' || state.cardPhase === 'open') return state;
  const next = cloneState(state);
  next.cardPhase = 'open';
  next.revealedFacts = addFactOnce(next.revealedFacts, NODES.F4.dossierFact.id);
  return next;
}

export function continueToNext(state) {
  const node = NODES[state.currentNode];
  if (!node) return state;

  if (node.type === 'report') {
    if (state.cardPhase !== 'open') return state;
  } else {
    if (state.cardPhase !== 'back') return state;
  }

  const next = cloneState(state);
  const targetId = node.nextNode;
  next.currentNode = targetId;
  next.selectedOption = null;
  next.preparedAdvantage = null;
  next.manualChecks = {};

  if (targetId === 'F4') {
    // F4 si presenta chiusa finché il discente non clicca «Vedi il referto»
    next.cardPhase = 'closed';
  } else if (targetId === 'DEBRIEF') {
    next.cardPhase = 'front';
  } else {
    next.cardPhase = 'front';
    const nextNode = NODES[targetId];
    if (nextNode?.dossierFact) {
      next.revealedFacts = addFactOnce(next.revealedFacts, nextNode.dossierFact.id);
    }
  }

  return next;
}

export function getUnlockedGlossary(state) {
  const currentIdx = FLOW_SEQUENCE.indexOf(state.currentNode);
  const f4Revealed = state.revealedFacts.includes('fact-f4');

  return GLOSSARY.filter((entry) => {
    if (entry.unlockedAtNode === 'F4') {
      return f4Revealed;
    }
    const reqIdx = FLOW_SEQUENCE.indexOf(entry.unlockedAtNode);
    return currentIdx >= reqIdx;
  });
}

export function getRevealedDossierFacts(state) {
  return state.revealedFacts
    .map((factId) => {
      const found = Object.values(NODES).find((n) => n.dossierFact?.id === factId);
      return found ? found.dossierFact : null;
    })
    .filter(Boolean);
}

export function getStatusMetrics(state) {
  const objectiveList = Object.keys(OBJECTIVES).map((id) => ({
    id,
    name: OBJECTIVES[id].name,
    status: state.objectives[id]
  }));

  const targetMetCount = objectiveList.filter(
    (o) => o.status === 'achieved' || o.status === 'recovered'
  ).length;
  const evaluatedCount = objectiveList.filter((o) => o.status !== 'pending').length;

  const disruptions = ['I1', 'I2', 'I3'].map((id) => {
    const resolved = Boolean(state.decisions[id]);
    const active = state.currentNode === id && !resolved;
    return { id, resolved, active };
  });

  const advantageList = ['A1', 'A2', 'A3'].map((id) => ({
    id,
    name: ADVANTAGES[id].name,
    status: state.advantages[id]
  }));

  return {
    objectives: objectiveList,
    targetMetCount,
    evaluatedCount,
    totalObjectives: 6,
    disruptions,
    disruptionsResolved: disruptions.filter((d) => d.resolved).length,
    disruptionsActive: disruptions.some((d) => d.active),
    advantages: advantageList,
    advantagesAvailable: advantageList.filter((a) => a.status === 'available').length,
    advantagesUsed: advantageList.filter((a) => a.status === 'used').length
  };
}

export function getStatusLabel(status) {
  switch (status) {
    case 'achieved':
      return 'Raggiunto';
    case 'recovered':
      return 'Recuperato';
    case 'not_achieved':
      return 'Non raggiunto';
    default:
      return 'In corso';
  }
}

export function getDebriefSummary(state) {
  const d = state.decisions;
  const rows = [
    {
      objective: OBJECTIVES.G1,
      status: state.objectives.G1,
      statusLabel: getStatusLabel(state.objectives.G1),
      lastChoice: d.D1 ? `D1/${d.D1.optionId} · ${d.D1.optionLabel}` : '—',
      motivation: d.D1 ? d.D1.consequence : '—',
      recoveryBreakdown: null
    },
    {
      objective: OBJECTIVES.G2,
      status: state.objectives.G2,
      statusLabel: getStatusLabel(state.objectives.G2),
      lastChoice:
        state.objectives.G2 === 'recovered' && d.I1
          ? `I1/${d.I1.optionId} · ${d.I1.optionLabel}`
          : d.D2
            ? `D2/${d.D2.optionId} · ${d.D2.optionLabel}`
            : '—',
      motivation:
        state.objectives.G2 === 'recovered' && d.I1
          ? d.I1.consequence
          : d.D2
            ? d.D2.consequence
            : '—',
      recoveryBreakdown:
        state.objectives.G2 === 'recovered' && d.D2 && d.I1
          ? {
              initial: `Decisione iniziale (D2/${d.D2.optionId}): ${d.D2.optionLabel} — ${d.D2.consequence}`,
              recovery: `Azione che ha colmato la lacuna (I1/${d.I1.optionId}): ${d.I1.optionLabel} — ${d.I1.consequence}`
            }
          : null
    },
    {
      objective: OBJECTIVES.G3,
      status: state.objectives.G3,
      statusLabel: getStatusLabel(state.objectives.G3),
      lastChoice: d.I1 ? `I1/${d.I1.optionId} · ${d.I1.optionLabel}` : '—',
      motivation: d.I1 ? d.I1.consequence : '—',
      recoveryBreakdown: null
    },
    {
      objective: OBJECTIVES.G4,
      status: state.objectives.G4,
      statusLabel: getStatusLabel(state.objectives.G4),
      lastChoice: d.I2 ? `I2/${d.I2.optionId} · ${d.I2.optionLabel}` : '—',
      motivation: d.I2 ? d.I2.consequence : '—',
      recoveryBreakdown:
        state.objectives.G4 === 'recovered' && d.D3 && d.I2
          ? {
              initial: `Decisione iniziale (D3/${d.D3.optionId}): ${d.D3.optionLabel} — ${d.D3.consequence}`,
              recovery: `Azione che ha colmato la lacuna (I2/${d.I2.optionId}): ${d.I2.optionLabel} — ${d.I2.consequence}`
            }
          : null
    },
    {
      objective: OBJECTIVES.G5,
      status: state.objectives.G5,
      statusLabel: getStatusLabel(state.objectives.G5),
      lastChoice: d.I3 ? `I3/${d.I3.optionId} · ${d.I3.optionLabel}` : '—',
      motivation: d.I3 ? d.I3.consequence : '—',
      recoveryBreakdown:
        state.objectives.G5 === 'recovered' && d.D4 && d.I3
          ? {
              initial: `Decisione iniziale (D4/${d.D4.optionId}): ${d.D4.optionLabel} — ${d.D4.consequence}`,
              recovery: `Azione che ha colmato la lacuna (I3/${d.I3.optionId}): ${d.I3.optionLabel} — ${d.I3.consequence}`
            }
          : null
    },
    {
      objective: OBJECTIVES.G6,
      status: state.objectives.G6,
      statusLabel: getStatusLabel(state.objectives.G6),
      lastChoice: d.D5 ? `D5/${d.D5.optionId} · ${d.D5.optionLabel}` : '—',
      motivation: d.D5 ? d.D5.consequence : '—',
      recoveryBreakdown: null
    }
  ];

  const advantageRows = ['A1', 'A2', 'A3'].map((id) => {
    const adv = ADVANTAGES[id];
    const status = state.advantages[id];
    return {
      id,
      name: adv.name,
      obtained: status === 'available' || status === 'used',
      used: status === 'used',
      workAvoided:
        status === 'used'
          ? adv.workAvoided
          : status === 'available'
            ? 'Ottenuto ma non utilizzato: il passaggio è stato gestito tramite percorso manuale o scelta alternativa.'
            : 'Non ottenuto nello snodo precedente: il percorso manuale equivalente ha comunque consentito di completare il passaggio.'
    };
  });

  return { rows, advantageRows };
}
