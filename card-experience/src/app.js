/**
 * RADAR XLH — Renderer UI & Controller Accessibile (V2 High-Impact Redesign)
 * Separazione delle responsabilità: solo DOM, focus, annunci e animazioni.
 * Zero sigle criptiche in Status Bar; testi clinici 100% fedeli a caseData.js.
 */

import {
  CHAPTERS,
  CASE_META,
  NODES,
  ADVANTAGES,
  OBJECTIVES,
  DEBRIEF_COPY,
  FLOW_SEQUENCE
} from './caseData.js';

import {
  createInitialState,
  startCase,
  selectOption,
  prepareAdvantage,
  cancelPreparedAdvantage,
  toggleManualCheck,
  requiresManualSteps,
  canConfirmChoice,
  confirmChoice,
  openReportF4,
  continueToNext,
  getApplicableAdvantage,
  getUnlockedGlossary,
  getRevealedDossierFacts,
  getStatusMetrics,
  getStatusLabel,
  getDebriefSummary
} from './engine.js';

import { loadSession, saveSession, clearSession } from './storage.js';

let state = createInitialState('guided');
let savedSessionForResume = null;
let incompatibleSessionNotice = false;
let isAnimatingFlip = false;
let reviewMode = false;
let selectedStartMode = 'guided';
const returnToUrl = (() => {
  try {
    const raw = new URLSearchParams(window.location.search).get('returnTo');
    if (!raw) return null;
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
})();

const appRoot = document.getElementById('app-root');
const headerActions = document.getElementById('header-actions');
const statusBarSection = document.getElementById('status-bar-section');
const statusBarEl = document.getElementById('status-bar');
const storageBanner = document.getElementById('storage-fallback-banner');
const announcer = document.getElementById('sr-announcer');

const drawerDossier = document.getElementById('drawer-dossier');
const drawerDossierBody = document.getElementById('drawer-dossier-body');
const drawerAdvantages = document.getElementById('drawer-advantages');
const drawerAdvantagesBody = document.getElementById('drawer-advantages-body');
const dialogGlossary = document.getElementById('dialog-glossary');
const dialogGlossaryBody = document.getElementById('dialog-glossary-body');
const dialogReset = document.getElementById('dialog-reset');
const btnConfirmReset = document.getElementById('btn-confirm-reset');

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function announce(message) {
  if (!announcer) return;
  announcer.textContent = '';
  requestAnimationFrame(() => {
    announcer.textContent = message;
  });
}

function persist() {
  if (state.currentNode === 'START') return;
  const ok = saveSession(state);
  if (!ok) {
    storageBanner.hidden = false;
  }
}

function getCurrentChapterInfo() {
  if (state.currentNode === 'START') return null;
  if (state.currentNode === 'DEBRIEF') {
    return { id: 'C05', label: DEBRIEF_COPY.chapterLabel };
  }
  const node = NODES[state.currentNode];
  return node ? { id: node.chapterId, label: node.chapterLabel } : null;
}

/* ══════════ RENDER HEADER ══════════ */
function renderHeader() {
  const chap = getCurrentChapterInfo();
  const isStarted = state.currentNode !== 'START';
  const modeLabel = state.mode === 'guided' ? 'Guidata' : 'Autonoma';

  let html = '';

  if (returnToUrl) {
    html += `<a href="${escapeHtml(returnToUrl)}" class="btn btn-secondary" style="min-height:38px;padding:6px 13px;font-size:0.8125rem;">← Torna alla piattaforma</a>`;
  }

  if (isStarted && chap) {
    html += `<span class="chapter-pill">${escapeHtml(chap.label)}</span>`;
    html += `<span class="mode-badge">Modalità ${escapeHtml(modeLabel)}</span>`;
    html += `<button type="button" class="btn btn-ghost" id="btn-open-glossary">Glossario</button>`;
    html += `<button type="button" class="btn btn-secondary" id="btn-open-reset" style="min-height:38px;padding:6px 13px;font-size:0.8125rem;">Ricomincia</button>`;
  } else {
    if (savedSessionForResume) {
      html += `<button type="button" class="btn btn-radar" id="btn-header-resume" style="min-height:38px;padding:6px 15px;font-size:0.875rem;">Riprendi</button>`;
    }
    html += `<button type="button" class="btn btn-ghost" id="btn-open-glossary">Glossario</button>`;
  }

  headerActions.innerHTML = html;

  document.getElementById('btn-open-glossary')?.addEventListener('click', openGlossaryDialog);
  document.getElementById('btn-open-reset')?.addEventListener('click', () => dialogReset.showModal());
  document.getElementById('btn-header-resume')?.addEventListener('click', handleResumeSession);
}

/* ══════════ RENDER PLANCIA DI STATO (ZERO SIGLE CRIPTICHE) ══════════ */
function renderStatusBar() {
  if (state.currentNode === 'START') {
    statusBarSection.hidden = true;
    return;
  }

  statusBarSection.hidden = false;
  const m = getStatusMetrics(state);

  // 1. 6 segmenti luminosi con tooltip leggibili in italiano chiaro
  const segmentsHtml = m.objectives
    .map((o) => {
      const cls = o.status !== 'pending' ? `target-seg--${o.status}` : '';
      const tip = `${o.name}: ${getStatusLabel(o.status)}`;
      return `<span class="target-seg ${cls}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}"></span>`;
    })
    .join('');

  // 2. 3 indicatori imprevisti
  const dotsHtml = m.disruptions
    .map((d, idx) => {
      const cls = d.active ? 'd-dot--active' : d.resolved ? 'd-dot--resolved' : '';
      const st = d.active ? 'Imprevisto attivo ora' : d.resolved ? 'Imprevisto gestito' : 'Non ancora incontrato';
      return `<span class="d-dot ${cls}" title="Imprevisto ${idx + 1}: ${st}" aria-label="Imprevisto ${idx + 1}: ${st}"></span>`;
    })
    .join('');

  const disruptionPillText = m.disruptionsActive
    ? 'Imprevisto in corso'
    : m.disruptionsResolved === 3
      ? 'Tutti gestiti'
      : 'Flusso regolare';

  // 3. Vantaggi con i loro NOMI REALI (mai A1/A2/A3 da soli)
  const unlockedAdvs = m.advantages.filter((a) => a.status !== 'unavailable');
  const advPillsHtml =
    unlockedAdvs.length > 0
      ? unlockedAdvs
          .map((a) => {
            const isUsed = a.status === 'used';
            return `<span class="adv-bar-pill ${isUsed ? 'adv-bar-pill--used' : ''}" title="${escapeHtml(a.name)}: ${isUsed ? 'Usato' : 'Disponibile'}">${escapeHtml(a.name)}</span>`;
          })
          .join('')
      : `<span class="adv-bar-empty">Nessuno ancora sbloccato</span>`;

  statusBarEl.innerHTML = `
    <div class="status-module" aria-label="Obiettivi del caso">
      <div class="status-module-top">
        <span class="status-module-label">Obiettivi target</span>
        <span class="status-module-metric">${m.targetMetCount} di ${m.totalObjectives} centrati</span>
      </div>
      <div class="target-segments" role="list">${segmentsHtml}</div>
      <div class="status-micro-legend" aria-hidden="true">
        <span class="legend-dot legend-dot--ok"><i></i>Raggiunto</span>
        <span class="legend-dot legend-dot--rec"><i></i>Recuperato</span>
        <span class="legend-dot legend-dot--miss"><i></i>Non raggiunto</span>
      </div>
    </div>

    <div class="status-module ${m.disruptionsActive ? 'status-module--alert' : ''}" aria-label="Imprevisti simulati">
      <div class="status-module-top">
        <span class="status-module-label">Imprevisti</span>
        <span class="status-module-metric">${m.disruptionsResolved} di 3 gestiti</span>
      </div>
      <div class="disruption-track">
        <div class="disruption-dots">${dotsHtml}</div>
        <span class="disruption-state-pill ${m.disruptionsActive ? 'disruption-state-pill--active' : ''}">${disruptionPillText}</span>
      </div>
    </div>

    <div class="status-module" aria-label="Vantaggi di Card Experience">
      <div class="status-module-top">
        <span class="status-module-label">Vantaggi</span>
        <span class="status-module-metric">${m.advantagesAvailable} ${m.advantagesAvailable === 1 ? 'disponibile' : 'disponibili'}${m.advantagesUsed > 0 ? ` · ${m.advantagesUsed} ${m.advantagesUsed === 1 ? 'usato' : 'usati'}` : ''}</span>
      </div>
      <div class="advantage-pills-row">${advPillsHtml}</div>
    </div>
  `;
}

/* ══════════ RENDER TIMELINE ══════════ */
function renderTimelineHtml() {
  const currentIdx = FLOW_SEQUENCE.indexOf(state.currentNode);
  const currentChapter = getCurrentChapterInfo()?.id;

  const stepsHtml = CHAPTERS.map((chap) => {
    const chapLastNodeIdx = Math.max(...chap.nodes.map((n) => FLOW_SEQUENCE.indexOf(n)));
    let cls = '';
    let ariaCurrent = '';
    if (chap.id === currentChapter) {
      cls = 'timeline-step--current';
      ariaCurrent = 'aria-current="step"';
    } else if (currentIdx > chapLastNodeIdx) {
      cls = 'timeline-step--done';
    }
    return `
      <div class="timeline-step ${cls}" ${ariaCurrent} title="${escapeHtml(chap.number + ' ' + chap.shortTitle)}">
        <span class="timeline-num">${chap.number}</span>
        <span class="timeline-label">${escapeHtml(chap.shortTitle)}</span>
      </div>
    `;
  }).join('');

  return `<nav class="chapter-timeline" aria-label="Capitoli di Card Experience">${stepsHtml}</nav>`;
}

/* ══════════ RENDER FASCICOLO & VANTAGGI (SIDEBAR + DRAWER) ══════════ */
function buildDossierHtml() {
  const facts = getRevealedDossierFacts(state);
  if (facts.length === 0) {
    return `<p class="empty-neutral">I dati emersi compaiono qui mano a mano che apri le scene del caso.</p>`;
  }

  return `
    <div class="dossier-list">
      ${facts
        .map(
          (f) => `
        <article class="dossier-entry">
          <div class="dossier-entry-chapter">${escapeHtml(f.chapter)}</div>
          <div class="dossier-entry-title">${escapeHtml(f.title)}</div>
          <ul>
            ${f.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </article>
      `
        )
        .join('')}
    </div>
  `;
}

function buildAdvantagesHtml() {
  const unlocked = ['A1', 'A2', 'A3'].filter((id) => state.advantages[id] !== 'unavailable');
  if (unlocked.length === 0) {
    return `<p class="empty-neutral">Nessun vantaggio ancora sbloccato. Ogni passaggio resta completabile con il percorso manuale equivalente.</p>`;
  }

  return `
    <div class="advantage-slot-list">
      ${unlocked
        .map((id) => {
          const adv = ADVANTAGES[id];
          const st = state.advantages[id];
          const isUsed = st === 'used';
          const isUsableNow =
            !isUsed &&
            adv.usableAtNode === state.currentNode &&
            state.cardPhase === 'front';
          const statusLabel = isUsed ? 'Usato' : isUsableNow ? 'Usalo qui' : 'Disponibile';

          return `
            <article class="advantage-card ${isUsed ? 'advantage-card--used' : ''}">
              <div class="advantage-card-head">
                <span class="advantage-card-name">${escapeHtml(adv.name)}</span>
                <span class="adv-status-tag">${statusLabel}</span>
              </div>
              <p class="advantage-card-desc">${escapeHtml(adv.cardText)}</p>
              ${
                state.mode === 'guided' && !isUsed
                  ? `<div class="advantage-scene-hint">Scena d’uso: ${escapeHtml(adv.usableSceneLabel)}</div>`
                  : ''
              }
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

/* ══════════ RENDER START SCREEN (CINEMATIC HERO) ══════════ */
function renderStartScreen() {
  let resumeHtml = '';
  if (savedSessionForResume) {
    const savedChap = NODES[savedSessionForResume.currentNode]?.chapterLabel || 'Capitolo 05 di 05';
    resumeHtml = `
      <div class="resume-banner" role="region" aria-label="Sessione salvata">
        <div class="resume-banner-text">
          <strong>Sessione precedente disponibile</strong>
          <span>Puoi riprendere da ${escapeHtml(savedChap)} (${savedSessionForResume.mode === 'guided' ? 'Modalità Guidata' : 'Modalità Autonoma'}).</span>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-radar" id="btn-resume-case">Riprendi</button>
          <button type="button" class="btn btn-secondary" id="btn-discard-saved">Nuova sessione</button>
        </div>
      </div>
    `;
  } else if (incompatibleSessionNotice) {
    resumeHtml = `
      <div class="resume-banner" role="status">
        <div class="resume-banner-text">
          <strong>Sessione precedente non compatibile con questa versione</strong>
          <span>Puoi avviare una nuova sessione senza corrompere lo storico.</span>
        </div>
        <button type="button" class="btn btn-secondary" id="btn-clear-incompat">Ricomincia</button>
      </div>
    `;
  }

  appRoot.innerHTML = `
    <div class="start-layout">
      ${resumeHtml}

      <section class="hero-stage">
        <div class="hero-stage-bg" aria-hidden="true"></div>
        <div class="hero-stage-scrim" aria-hidden="true"></div>
        <div class="hero-stage-inner">
          <div>
            <div class="hero-kicker">${escapeHtml(CASE_META.experienceLabel)}</div>
            <h1 class="hero-title">${escapeHtml(CASE_META.experienceTitle)}</h1>
            <p class="hero-tagline">${escapeHtml(CASE_META.taglinePrimary)}</p>
            <p class="hero-subtagline">${escapeHtml(CASE_META.taglineSecondary)}</p>
            <span class="hero-stats-strip">${escapeHtml(CASE_META.summaryStats)}</span>
          </div>
          <div class="hero-deck-preview" aria-hidden="true">
            <div class="radar-orbit-box">
              <span class="orbit-ring orbit-ring--1"></span>
              <span class="orbit-ring orbit-ring--2"></span>
              <span class="orbit-ring orbit-ring--3"></span>
              <div class="preview-card preview-card--case">
                <small>Caso</small>
                <span>Passaggio</span>
              </div>
              <div class="preview-card preview-card--disruption">
                <small>Imprevisto</small>
                <span>Rinvio visita</span>
              </div>
              <div class="preview-card preview-card--advantage">
                <small>Vantaggio</small>
                <span>Referente</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="start-cards-grid">
        <section class="info-panel" aria-labelledby="role-panel-title">
          <h2 id="role-panel-title">Leggi il tuo ruolo</h2>
          <p>${escapeHtml(CASE_META.introText)}</p>
          <div class="role-callout">
            «${escapeHtml(CASE_META.roleStatement)}»
          </div>
        </section>

        <section class="info-panel" aria-labelledby="mode-panel-title">
          <h2 id="mode-panel-title">Scegli modalità</h2>
          <div class="mode-selector-grid" role="radiogroup" aria-labelledby="mode-panel-title">
            ${Object.values(CASE_META.modes)
              .map(
                (m) => `
              <label class="mode-option-label">
                <input type="radio" name="case-mode" value="${m.id}" ${selectedStartMode === m.id ? 'checked' : ''} />
                <div class="mode-card">
                  <div class="mode-card-head">
                    <span class="mode-card-title">${escapeHtml(m.label)}</span>
                    <span class="mode-card-time">${escapeHtml(m.duration)}</span>
                  </div>
                  <p class="mode-card-desc">${escapeHtml(m.description)}</p>
                </div>
              </label>
            `
              )
              .join('')}
          </div>

          <div class="start-cta-bar">
            <button type="button" class="btn btn-primary" id="btn-start-case">Inizia il caso</button>
          </div>
        </section>
      </div>
    </div>
  `;

  document.querySelectorAll('input[name="case-mode"]').forEach((input) => {
    input.addEventListener('change', (e) => {
      selectedStartMode = e.target.value;
    });
  });

  document.getElementById('btn-start-case')?.addEventListener('click', () => {
    clearSession();
    savedSessionForResume = null;
    reviewMode = false;
    state = startCase(state, selectedStartMode);
    persist();
    renderAll({ enterAnimation: true, focusSelector: '#active-card-title' });
    announce('Caso avviato: Capitolo 01 di 05, Esordio e prima risposta.');
  });

  document.getElementById('btn-resume-case')?.addEventListener('click', handleResumeSession);
  document.getElementById('btn-discard-saved')?.addEventListener('click', () => {
    clearSession();
    savedSessionForResume = null;
    renderAll();
  });
  document.getElementById('btn-clear-incompat')?.addEventListener('click', () => {
    clearSession();
    incompatibleSessionNotice = false;
    renderAll();
  });
}

function handleResumeSession() {
  if (!savedSessionForResume) return;
  state = savedSessionForResume;
  savedSessionForResume = null;
  reviewMode = false;
  renderAll({ enterAnimation: false, focusSelector: '#active-card-title' });
  announce('Sessione ripresa.');
}

/* ══════════ RENDER DECISION / DISRUPTION CARD ══════════ */
function renderDecisionCardHtml(node) {
  const isDisruption = node.type === 'disruption';
  const isBack = state.cardPhase === 'back';
  const decision = state.decisions[node.id];
  const applicableAdv = getApplicableAdvantage(state);
  const showManual = requiresManualSteps(state);
  const confirmReady = canConfirmChoice(state);

  const ribbonClass = isDisruption ? 'card-ribbon--disruption' : 'card-ribbon--case';
  const cardExtraClass = isDisruption ? 'clinical-card--disruption' : '';

  const frontHtml = `
    <div id="card-face-front" ${isBack ? 'hidden inert' : ''}>
      <div class="card-ribbon ${ribbonClass}">
        <span class="ribbon-tag">${escapeHtml(node.badge)}</span>
        <span>${escapeHtml(node.chapterLabel)}</span>
      </div>
      <div class="card-body">
        <h1 id="active-card-title" class="card-title" tabindex="-1">${escapeHtml(node.title)}</h1>
        <div class="scene-narrative">«${escapeHtml(node.sceneText)}»</div>

        ${
          state.mode === 'guided' && node.guidedPrompt
            ? `
          <div class="guided-box">
            <strong>Domanda di orientamento</strong>
            <span>${escapeHtml(node.guidedPrompt)}</span>
          </div>
        `
            : ''
        }

        ${
          applicableAdv
            ? `
          <div class="advantage-inline-box" aria-label="Vantaggio disponibile in questa scena">
            <div class="advantage-inline-head">
              <span class="advantage-inline-title">Vantaggio pronto: ${escapeHtml(applicableAdv.name)}</span>
              <span class="adv-status-tag">${state.preparedAdvantage === applicableAdv.id ? 'Preparato sul fronte' : 'Usalo qui'}</span>
            </div>
            <p class="advantage-card-desc">${escapeHtml(applicableAdv.cardText)}</p>
            ${
              state.preparedAdvantage === applicableAdv.id && node.advantagePreview
                ? `
              <ul class="advantage-preview-list">
                ${node.advantagePreview.lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}
              </ul>
            `
                : ''
            }
            <div class="advantage-inline-actions">
              ${
                state.preparedAdvantage === applicableAdv.id
                  ? `<button type="button" class="btn btn-secondary" id="btn-cancel-adv" style="min-height:40px;padding:7px 14px;font-size:0.875rem;">Procedi senza vantaggio</button>`
                  : `<button type="button" class="btn btn-advantage" id="btn-use-adv" data-adv="${applicableAdv.id}">${escapeHtml(applicableAdv.useActionLabel)}</button>`
              }
            </div>
          </div>
        `
            : ''
        }

        <fieldset class="decision-fieldset">
          <legend class="decision-legend">${escapeHtml(node.question)}</legend>
          <div class="options-list">
            ${node.options
              .map(
                (opt) => `
              <label class="radio-option">
                <input
                  type="radio"
                  name="decision-option"
                  value="${opt.id}"
                  ${state.selectedOption === opt.id ? 'checked' : ''}
                />
                <div class="radio-card">
                  <span class="radio-letter" aria-hidden="true">${opt.id}</span>
                  <span class="radio-text">${escapeHtml(opt.label)}</span>
                </div>
              </label>
            `
              )
              .join('')}
          </div>
        </fieldset>

        ${
          showManual && node.manualSteps
            ? `
          <div class="manual-steps-box" role="region" aria-labelledby="manual-steps-heading">
            <div id="manual-steps-heading" class="manual-steps-title">${escapeHtml(node.manualSteps.title)}</div>
            <p class="manual-steps-desc">${escapeHtml(node.manualSteps.description)}</p>
            <div class="manual-check-list">
              ${node.manualSteps.items
                .map(
                  (item) => `
                <label class="manual-check">
                  <input type="checkbox" data-manual-step="${item.id}" ${state.manualChecks[item.id] ? 'checked' : ''} />
                  <span>${escapeHtml(item.label)}</span>
                </label>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }

        <div class="card-footer-actions">
          <span class="confirm-hint">
            ${
              !state.selectedOption
                ? 'Seleziona un’opzione per abilitare la conferma.'
                : showManual && !confirmReady
                  ? 'Completa i passaggi manuali sopra per confermare.'
                  : state.preparedAdvantage
                    ? `Confermando userai «${ADVANTAGES[state.preparedAdvantage].name}» sull’opzione ${state.selectedOption}.`
                    : 'Conferma per girare la card e vedere la conseguenza.'
            }
          </span>
          <button type="button" class="btn btn-primary" id="btn-confirm-choice" ${confirmReady ? '' : 'disabled'}>
            Conferma scelta
          </button>
        </div>
      </div>
    </div>
  `;

  const backHtml = `
    <div id="card-face-back" ${!isBack ? 'hidden inert' : ''}>
      <div class="card-ribbon ${ribbonClass}">
        <span class="ribbon-tag">${escapeHtml(node.badge)} · Esito</span>
        <span>${escapeHtml(node.chapterLabel)}</span>
      </div>
      <div class="card-body">
        <h2 id="back-consequence-heading" class="back-heading" tabindex="-1">Conseguenza della scelta</h2>
        <h3 class="card-title" style="font-size:1.5rem;margin-bottom:14px;">${escapeHtml(node.title)}</h3>

        ${
          decision
            ? `
          <div class="outcome-badges-row">
            ${decision.outcomes
              .map((out) => {
                const obj = OBJECTIVES[out.objectiveId];
                const label =
                  out.status === 'pending'
                    ? `${obj.name} · ${out.note}`
                    : `${obj.name}: ${getStatusLabel(out.status)}`;
                return `<span class="outcome-pill outcome-pill--${out.status}">${escapeHtml(label)}</span>`;
              })
              .join('')}
          </div>

          <div class="consequence-box">
            <p class="consequence-quote">«${escapeHtml(decision.consequence)}»</p>
            <p class="consequence-choice-recap">Scelta confermata (${decision.optionId}): ${escapeHtml(decision.optionLabel)}</p>
          </div>

          ${
            decision.unlockedAdvantage
              ? `
            <div class="advantage-unlocked-card">
              <div class="advantage-unlocked-kicker">Vantaggio sbloccato · Disponibile</div>
              <div class="advantage-unlocked-title">${escapeHtml(ADVANTAGES[decision.unlockedAdvantage].name)}</div>
              <p class="advantage-unlocked-text">${escapeHtml(ADVANTAGES[decision.unlockedAdvantage].cardText)}</p>
            </div>
          `
              : ''
          }

          ${
            decision.usedAdvantage
              ? `
            <div class="advantage-unlocked-card">
              <div class="advantage-unlocked-kicker">Vantaggio utilizzato · Usato</div>
              <div class="advantage-unlocked-title">${escapeHtml(ADVANTAGES[decision.usedAdvantage].name)}</div>
              <p class="advantage-unlocked-text">${escapeHtml(ADVANTAGES[decision.usedAdvantage].workAvoided)}</p>
            </div>
          `
              : ''
          }
        `
            : ''
        }

        <div class="card-footer-actions">
          <span class="confirm-hint">La scelta è registrata nella tua Card Experience.</span>
          <button type="button" class="btn btn-primary" id="btn-continue-next">Continua</button>
        </div>
      </div>
    </div>
  `;

  return `
    <div class="card-stage">
      <article id="active-clinical-card" class="clinical-card ${cardExtraClass}">
        ${frontHtml}
        ${backHtml}
      </article>
    </div>
  `;
}

/* ══════════ RENDER REPORT F4 ══════════ */
function renderReportF4Html(node) {
  const isOpen = state.cardPhase === 'open';
  return `
    <div class="card-stage">
      <article id="active-clinical-card" class="report-card">
        <div class="card-ribbon card-ribbon--report">
          <span class="report-stamp">${escapeHtml(node.badge)}</span>
          <span>${escapeHtml(node.chapterLabel)}</span>
        </div>
        ${
          !isOpen
            ? `
          <div class="report-closed-cover">
            <div class="report-closed-inner">
              <h1 id="active-card-title" class="card-title" tabindex="-1">${escapeHtml(node.title)}</h1>
              <p>Il referto del caso è ora disponibile dopo le decisioni sul dolore focale. Questa scheda è non valutativa.</p>
              <button type="button" class="btn btn-radar" id="btn-open-report-f4">${escapeHtml(node.triggerLabel)}</button>
            </div>
          </div>
        `
            : `
          <div class="card-body report-reveal">
            <h1 id="active-card-title" class="card-title" tabindex="-1">${escapeHtml(node.title)}</h1>
            <div class="report-document-sheet">
              <span class="report-document-stamp">${escapeHtml(node.badge)}</span>
              <p class="report-document-text">«${escapeHtml(node.reportText)}»</p>
            </div>
            <div class="card-footer-actions">
              <span class="confirm-hint">Il referto è identico in tutti i rami e viene archiviato nei dati emersi.</span>
              <button type="button" class="btn btn-primary" id="btn-continue-next">${escapeHtml(node.continueLabel)}</button>
            </div>
          </div>
        `
        }
      </article>
    </div>
  `;
}

/* ══════════ RENDER WORKSPACE ══════════ */
function renderWorkspace(options = {}) {
  const node = NODES[state.currentNode];
  const dossierHtml = buildDossierHtml();
  const advantagesHtml = buildAdvantagesHtml();
  const factsCount = getRevealedDossierFacts(state).length;
  const advAvailCount = Object.values(state.advantages).filter((v) => v === 'available').length;

  const mainCardHtml =
    node.type === 'report' ? renderReportF4Html(node) : renderDecisionCardHtml(node);

  appRoot.innerHTML = `
    ${renderTimelineHtml()}

    <div class="mobile-panel-bar">
      <button type="button" class="btn btn-secondary" id="btn-mobile-dossier">Dati emersi (${factsCount})</button>
      <button type="button" class="btn btn-secondary" id="btn-mobile-advantages">Vantaggi (${advAvailCount})</button>
    </div>

    <div class="workspace-grid">
      <div>${mainCardHtml}</div>

      <aside class="sidebar-desktop" aria-label="Dati emersi e vantaggi">
        <section class="side-card">
          <div class="side-card-head">
            <h2 class="side-card-title">Dati emersi</h2>
            <span class="side-card-count">${factsCount} ${factsCount === 1 ? 'voce' : 'voci'}</span>
          </div>
          ${dossierHtml}
        </section>

        <section class="side-card">
          <div class="side-card-head">
            <h2 class="side-card-title">Vantaggi</h2>
            <span class="side-card-count">${advAvailCount} ${advAvailCount === 1 ? 'pronto' : 'pronti'}</span>
          </div>
          ${advantagesHtml}
        </section>
      </aside>
    </div>
  `;

  if (options.enterAnimation && !prefersReducedMotion()) {
    const card = document.getElementById('active-clinical-card');
    if (card) card.classList.add('clinical-card--entering');
  }

  document.getElementById('btn-mobile-dossier')?.addEventListener('click', () => {
    drawerDossierBody.innerHTML = buildDossierHtml();
    drawerDossier.showModal();
  });
  document.getElementById('btn-mobile-advantages')?.addEventListener('click', () => {
    drawerAdvantagesBody.innerHTML = buildAdvantagesHtml();
    drawerAdvantages.showModal();
  });

  document.querySelectorAll('input[name="decision-option"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      state = selectOption(state, e.target.value);
      persist();
      renderWorkspace();
      const sel = document.querySelector(`input[name="decision-option"][value="${e.target.value}"]`);
      if (sel) sel.focus();
    });
  });

  document.getElementById('btn-use-adv')?.addEventListener('click', (e) => {
    const advId = e.currentTarget.dataset.adv;
    state = prepareAdvantage(state, advId);
    persist();
    renderWorkspace();
    announce(`Vantaggio ${ADVANTAGES[advId].name} preparato sul fronte. Conferma la scelta per utilizzarlo.`);
  });

  document.getElementById('btn-cancel-adv')?.addEventListener('click', () => {
    state = cancelPreparedAdvantage(state);
    persist();
    renderWorkspace();
    announce('Preparazione del vantaggio annullata. Puoi procedere senza vantaggio.');
  });

  document.querySelectorAll('input[data-manual-step]').forEach((cb) => {
    cb.addEventListener('change', (e) => {
      const stepId = e.target.dataset.manualStep;
      state = toggleManualCheck(state, stepId, e.target.checked);
      persist();
      renderWorkspace();
      const ref = document.querySelector(`input[data-manual-step="${stepId}"]`);
      if (ref) ref.focus();
    });
  });

  document.getElementById('btn-confirm-choice')?.addEventListener('click', handleConfirmWithFlip);

  document.getElementById('btn-open-report-f4')?.addEventListener('click', () => {
    state = openReportF4(state);
    persist();
    renderAll({ focusSelector: '#active-card-title' });
    announce('Referto aperto: dato del caso disponibile.');
  });

  document.getElementById('btn-continue-next')?.addEventListener('click', () => {
    state = continueToNext(state);
    persist();
    renderAll({ enterAnimation: true, focusSelector: '#active-card-title' });
    const nextTitle =
      state.currentNode === 'DEBRIEF'
        ? DEBRIEF_COPY.title
        : NODES[state.currentNode]?.title || '';
    announce(`Passaggio a: ${nextTitle}`);
  });
}

function handleConfirmWithFlip() {
  if (isAnimatingFlip || !canConfirmChoice(state)) return;

  const committedState = confirmChoice(state);
  if (committedState === state) return;

  const cardEl = document.getElementById('active-clinical-card');
  const node = NODES[state.currentNode];
  const decision = committedState.decisions[node.id];

  state = committedState;
  persist();
  renderStatusBar();

  const finishFlipToBack = () => {
    isAnimatingFlip = false;
    renderAll({ focusSelector: '#back-consequence-heading' });
    announce(`Conseguenza della scelta: ${decision.consequence}`);
  };

  if (prefersReducedMotion() || !cardEl) {
    finishFlipToBack();
    return;
  }

  isAnimatingFlip = true;
  const confirmBtn = document.getElementById('btn-confirm-choice');
  if (confirmBtn) confirmBtn.disabled = true;

  cardEl.classList.add('clinical-card--flip-out');

  let swapped = false;
  const doSwap = () => {
    if (swapped) return;
    swapped = true;
    renderWorkspace();
    const newCard = document.getElementById('active-clinical-card');
    if (!newCard) {
      finishFlipToBack();
      return;
    }
    newCard.classList.add('clinical-card--flip-in');
    let finished = false;
    const onFlipInEnd = () => {
      if (finished) return;
      finished = true;
      newCard.classList.remove('clinical-card--flip-in');
      isAnimatingFlip = false;
      const heading = document.getElementById('back-consequence-heading');
      if (heading) heading.focus();
      announce(`Conseguenza della scelta: ${decision.consequence}`);
    };
    newCard.addEventListener('animationend', onFlipInEnd, { once: true });
    window.setTimeout(onFlipInEnd, 240);
  };

  cardEl.addEventListener('animationend', doSwap, { once: true });
  window.setTimeout(doSwap, 210);
}

/* ══════════ RENDER DEBRIEF ══════════ */
function renderDebrief() {
  const { rows, advantageRows } = getDebriefSummary(state);

  const reviewHtml = reviewMode
    ? `
      <section class="debrief-card" aria-labelledby="review-heading">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <h2 id="review-heading" style="margin:0;">Rivedi il percorso (sola lettura)</h2>
          <button type="button" class="btn btn-secondary" id="btn-close-review" style="min-height:38px;padding:6px 14px;font-size:0.875rem;">Chiudi riesame</button>
        </div>
        <div class="review-list">
          ${state.history
            .map((h) => {
              const node = NODES[h.nodeId];
              return `
                <article class="review-item">
                  <div class="review-item-head">
                    <strong>${escapeHtml(node.title)}</strong>
                    <span class="chapter-pill">${escapeHtml(node.chapterLabel)}</span>
                  </div>
                  <p style="font-size:0.9375rem;color:var(--gray-700);margin-bottom:8px;">«${escapeHtml(node.sceneText)}»</p>
                  <p style="font-size:0.9375rem;font-weight:700;color:var(--navy-deep);margin-bottom:4px;">Scelta (${h.optionId}): ${escapeHtml(h.optionLabel)}</p>
                  <p style="font-size:0.9375rem;color:var(--gray-800);">Conseguenza: «${escapeHtml(h.consequence)}»</p>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `
    : '';

  appRoot.innerHTML = `
    ${renderTimelineHtml()}

    <div class="debrief-shell">
      <section class="debrief-hero">
        <div class="debrief-hero-inner">
          <h1 id="active-card-title" tabindex="-1">${escapeHtml(DEBRIEF_COPY.title)}</h1>
          <p class="debrief-fixed-text">«${escapeHtml(DEBRIEF_COPY.fixedText)}»</p>
        </div>
      </section>

      <section class="debrief-card" aria-labelledby="debrief-objectives-title">
        <h2 id="debrief-objectives-title">Esito dei sei obiettivi formativi</h2>
        <div class="debrief-rows">
          ${rows
            .map(
              (r) => `
            <article class="debrief-row">
              <div class="debrief-row-head">
                <span class="debrief-row-title">${escapeHtml(r.objective.name)}</span>
                <span class="outcome-pill outcome-pill--${r.status}">${escapeHtml(r.statusLabel)}</span>
              </div>
              <div class="debrief-row-choice">Ultima scelta rilevante: ${escapeHtml(r.lastChoice)}</div>
              <div class="debrief-row-motivation">Motivazione: «${escapeHtml(r.motivation)}»</div>
              ${
                r.recoveryBreakdown
                  ? `
                <div class="recovery-two-rows">
                  <div><strong>1.</strong> ${escapeHtml(r.recoveryBreakdown.initial)}</div>
                  <div><strong>2.</strong> ${escapeHtml(r.recoveryBreakdown.recovery)}</div>
                </div>
              `
                  : ''
              }
            </article>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="debrief-card" aria-labelledby="debrief-advantages-title">
        <h2 id="debrief-advantages-title">Vantaggi nel percorso</h2>
        <div class="debrief-rows">
          ${advantageRows
            .map(
              (a) => `
            <article class="debrief-row">
              <div class="debrief-row-head">
                <span class="debrief-row-title">${escapeHtml(a.name)}</span>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <span class="outcome-pill ${a.obtained ? 'outcome-pill--achieved' : 'outcome-pill--pending'}">
                    Ottenuto: ${a.obtained ? 'Sì' : 'No'}
                  </span>
                  <span class="outcome-pill ${a.used ? 'outcome-pill--recovered' : 'outcome-pill--pending'}">
                    Usato: ${a.used ? 'Sì' : 'No'}
                  </span>
                </div>
              </div>
              <div class="debrief-row-motivation">${escapeHtml(a.workAvoided)}</div>
            </article>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="debrief-question-box" aria-label="Domanda di chiusura">
        <strong>Riflessione conclusiva</strong>
        <p>«${escapeHtml(DEBRIEF_COPY.closingQuestion)}»</p>
      </section>

      <div class="debrief-actions">
        <button type="button" class="btn btn-secondary" id="btn-toggle-review">
          ${reviewMode ? 'Nascondi percorso' : 'Rivedi il percorso'}
        </button>
        <button type="button" class="btn btn-primary" id="btn-debrief-reset">Ricomincia</button>
      </div>

      ${reviewHtml}
    </div>
  `;

  document.getElementById('btn-toggle-review')?.addEventListener('click', () => {
    reviewMode = !reviewMode;
    renderDebrief();
  });

  document.getElementById('btn-close-review')?.addEventListener('click', () => {
    reviewMode = false;
    renderDebrief();
  });

  document.getElementById('btn-debrief-reset')?.addEventListener('click', () => {
    dialogReset.showModal();
  });
}

/* ══════════ GLOSSARIO ══════════ */
function openGlossaryDialog() {
  const entries = getUnlockedGlossary(state);
  if (entries.length === 0) {
    dialogGlossaryBody.innerHTML = `<p class="empty-neutral">Avvia il caso per consultare i termini clinici introdotti nelle scene.</p>`;
  } else {
    dialogGlossaryBody.innerHTML = `
      <dl>
        ${entries
          .map(
            (e) => `
          <div class="glossary-item">
            <dt>${escapeHtml(e.term)}</dt>
            <dd>${escapeHtml(e.definition)}</dd>
          </div>
        `
          )
          .join('')}
      </dl>
    `;
  }
  dialogGlossary.showModal();
}

/* ══════════ RENDER ROOT ══════════ */
function renderAll(options = {}) {
  renderHeader();
  renderStatusBar();

  if (state.currentNode === 'START') {
    renderStartScreen();
  } else if (state.currentNode === 'DEBRIEF') {
    renderDebrief();
  } else {
    renderWorkspace(options);
  }

  if (options.focusSelector) {
    requestAnimationFrame(() => {
      const target = document.querySelector(options.focusSelector);
      if (target) target.focus();
    });
  }
}

/* ══════════ BOOTSTRAP ══════════ */
function init() {
  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(btn.dataset.closeDialog);
      if (dlg && dlg.open) dlg.close();
    });
  });

  btnConfirmReset?.addEventListener('click', () => {
    clearSession();
    savedSessionForResume = null;
    reviewMode = false;
    state = createInitialState(selectedStartMode);
    if (dialogReset.open) dialogReset.close();
    renderAll();
    announce('Sessione azzerata. Sei tornato alla schermata di avvio.');
  });

  const loaded = loadSession();
  if (loaded.status === 'unavailable') {
    storageBanner.hidden = false;
  } else if (loaded.status === 'incompatible') {
    incompatibleSessionNotice = true;
  } else if (loaded.status === 'ok' && loaded.state) {
    if (loaded.state.currentNode !== 'START') {
      savedSessionForResume = loaded.state;
    }
  }

  renderAll();
}

try {
  init();
} catch (err) {
  appRoot.innerHTML = `
    <div class="info-panel" role="alert">
      <h2>Impossibile caricare il contenuto</h2>
      <p>Si è verificato un problema nel caricamento di Card Experience.</p>
      <div style="margin-top:16px;">
        <button type="button" class="btn btn-primary" onclick="window.location.reload()">Riprova</button>
      </div>
    </div>
  `;
}
