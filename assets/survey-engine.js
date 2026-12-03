/* ═══════════════════════════════════════════════════════════════════════
   RADAR XLH — Convergent Survey Engine (01.03 · 03.04 · 07.04)
   Zero-scroll viewport-locked stepper, constraint enforcement & export
   ═══════════════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const rawKey = (params.get("survey") || "0103").replace(/[^0-9]/g, "");
  const surveyKey = SURVEYS_CATALOG[rawKey] ? rawKey : "0103";
  const survey = SURVEYS_CATALOG[surveyKey];
  const returnTo = params.get("returnTo") || `./index.html?module=${survey.moduleId}#stageViewer`;
  const STORAGE_KEY = `radar_xlh_survey_v1_${surveyKey}`;

  // Step index: 0 = Cappello introduttivo, 1..12 = Domande, 13 = Riepilogo, 14 = Conferma
  let state = loadState();
  let currentStep = state.submitted ? 14 : 0;

  function defaultState() {
    return {
      surveyKey,
      unitId: survey.unitId,
      answers: {},
      updatedAt: null,
      submitted: false,
      submittedAt: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, answers: parsed.answers || {} };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getAns(qId) {
    if (!state.answers[qId] || typeof state.answers[qId] !== "object") {
      state.answers[qId] = {};
    }
    return state.answers[qId];
  }

  // ── VALUTAZIONE COMPLETEZZA PER SINGOLA DOMANDA ──
  function isQuestionAnswered(q) {
    const a = state.answers[q.id];
    if (!a) return false;

    switch (q.type) {
      case "multi_group_radio":
        return q.groups.every(g => Boolean(a[g.key]));

      case "matrix_radio":
        if (q.bypassOption && a._bypass) return true;
        return q.rows.every(r => Boolean(a[r.key]));

      case "episode_open":
        if (a.alternative) return true;
        return Boolean((a.text && a.text.trim().length > 0) || a.phase);

      case "multi_select_capped":
        return Array.isArray(a.selected) && a.selected.length > 0;

      case "radio_with_open":
        return Boolean(a.choice);

      case "family_ab":
        return Boolean(a.partA);

      case "priority_rank":
        if (q.bypassOption && a._bypass) return true;
        return Boolean(a.p1);

      case "open_with_bypass":
        if (a._bypass) return true;
        return Boolean(a.text && a.text.trim().length > 0);

      case "final_eval_ab":
        return Boolean(a.partA) && q.partBRows.every(r => Boolean(a.partB && a.partB[r.key]));

      case "commitment_90d":
        if (a.alternative) return true;
        return Boolean(a.azione && a.azione.trim().length > 0);

      default:
        return false;
    }
  }

  function countAnswered() {
    return survey.questions.filter(isQuestionAnswered).length;
  }

  // ── FORMATTING RISPOSTA PER RIEPILOGO ──
  function formatAnswerSummary(q) {
    const a = state.answers[q.id];
    if (!a || !isQuestionAnswered(q)) return "Non ancora compilata";

    switch (q.type) {
      case "multi_group_radio":
        return q.groups.map(g => {
          const opt = g.options.find(o => o.value === a[g.key]);
          const valLabel = opt ? opt.label : a[g.key];
          const extra = opt && opt.hasOtherInput && a[`${g.key}_other`] ? ` (${a[`${g.key}_other`]})` : "";
          return `${g.label}: ${valLabel}${extra}`;
        }).join(" · ");

      case "matrix_radio": {
        if (q.bypassOption && a._bypass) return q.bypassOption.label;
        const filled = q.rows.filter(r => a[r.key]).length;
        let extra = "";
        if (q.optionalRef && (a._refArea || a._refStruct)) {
          extra = ` · Riferimento: Area ${a._refArea || "—"} ${a._refStruct || ""}`.trim();
        }
        if (q.optionalTextarea && a._trace && a._trace.trim()) {
          extra += ` · Traccia: "${a._trace.trim().slice(0, 80)}"`;
        }
        return `${filled}/${q.rows.length} voci compilate${extra}`;
      }

      case "episode_open": {
        if (a.alternative) {
          const alt = q.alternatives.find(o => o.value === a.alternative);
          return alt ? alt.label : a.alternative;
        }
        const phaseTxt = a.phase ? `[${a.phase}] ` : "";
        return `${phaseTxt}${(a.text || "").trim().slice(0, 140) || "Solo fase selezionata"}`;
      }

      case "multi_select_capped": {
        const labels = (a.selected || []).map(v => {
          const opt = q.options.find(o => o.value === v);
          if (!opt) return v;
          const extra = opt.hasOtherInput && a.otherText ? ` (${a.otherText})` : "";
          return `${opt.label}${extra}`;
        });
        return labels.join(" · ");
      }

      case "radio_with_open": {
        const opt = q.options.find(o => o.value === a.choice);
        const base = opt ? opt.label : a.choice;
        const extra = opt && opt.hasOtherInput && a.otherText ? ` (${a.otherText})` : "";
        const qText = a.openText && a.openText.trim() ? ` — Quesito: "${a.openText.trim().slice(0, 90)}"` : "";
        return `${base}${extra}${qText}`;
      }

      case "family_ab": {
        const optA = q.partAOptions.find(o => o.value === a.partA);
        let txt = `A: ${optA ? optA.label : a.partA}`;
        if (Array.isArray(a.partB) && a.partB.length) {
          const bLabels = a.partB.map(v => {
            const o = q.partBOptions.find(x => x.value === v);
            return o ? o.label : v;
          });
          txt += ` · B: ${bLabels.join(", ")}`;
        }
        return txt;
      }

      case "priority_rank": {
        if (q.bypassOption && a._bypass) return q.bypassOption.label;
        const r1 = q.rows.find(r => r.key === a.p1);
        const r2 = q.rows.find(r => r.key === a.p2);
        return `Priorità 1: ${r1 ? r1.label : "—"}${r2 ? ` · Priorità 2: ${r2.label}` : ""}`;
      }

      case "open_with_bypass":
        if (a._bypass) return q.bypassOption.label;
        return (a.text || "").trim().slice(0, 150);

      case "final_eval_ab": {
        const optA = q.partAOptions.find(o => o.value === a.partA);
        const bCount = a.partB ? Object.keys(a.partB).length : 0;
        return `A: ${optA ? optA.label : "—"} · B: ${bCount}/${q.partBRows.length} ambiti valutati`;
      }

      case "commitment_90d": {
        if (a.alternative) {
          const alt = q.alternatives.find(o => o.value === a.alternative);
          return alt ? alt.label : a.alternative;
        }
        return `Azione: ${(a.azione || "").trim().slice(0, 100)}${a.interlocutore ? ` · Risorsa: ${a.interlocutore.trim().slice(0, 50)}` : ""}`;
      }

      default:
        return "Compilata";
    }
  }

  // ── RENDER HEADER & PROGRESS ──
  function initChrome() {
    document.title = `${survey.title} · RADAR XLH (${survey.unitId.substring(0, 5)})`;
    document.getElementById("svBrandCode").textContent = survey.badge;
    document.getElementById("svBrandTitle").textContent = survey.title;

    const btnReturn = document.getElementById("svReturnBtn");
    btnReturn.href = returnTo;
  }

  function renderProgress() {
    const wrap = document.getElementById("svProgressWrap");
    const fill = document.getElementById("svLinearFill");
    const total = survey.questions.length;

    if (currentStep === 0 || currentStep === 14) {
      wrap.classList.add("is-hidden");
      fill.style.width = currentStep === 14 ? "100%" : "0%";
      return;
    }

    wrap.classList.remove("is-hidden");
    const stepPill = document.getElementById("svStepPill");
    const crumb = document.getElementById("svSectionCrumb");
    const dots = document.getElementById("svDotsNav");

    if (currentStep <= total) {
      const q = survey.questions[currentStep - 1];
      stepPill.textContent = `Domanda ${q.num} di ${total}`;
      crumb.textContent = q.section;
      fill.style.width = `${Math.round((currentStep / (total + 1)) * 100)}%`;
    } else {
      stepPill.textContent = "Riepilogo Finale";
      crumb.textContent = `${countAnswered()} di ${total} domande compilate`;
      fill.style.width = "96%";
    }

    dots.innerHTML = survey.questions.map((q, idx) => {
      const stepNum = idx + 1;
      const cls = [
        "sv-dot-btn",
        stepNum === currentStep ? "is-current" : "",
        isQuestionAnswered(q) ? "is-answered" : ""
      ].filter(Boolean).join(" ");
      return `<button type="button" class="${cls}" data-jump="${stepNum}" title="Domanda ${q.num}: ${esc(q.title)}">${q.num}</button>`;
    }).join("");

    dots.querySelectorAll("[data-jump]").forEach(btn => {
      btn.addEventListener("click", () => {
        goToStep(parseInt(btn.dataset.jump, 10));
      });
    });
  }

  // ── RENDER STEP 0: CAPPELLO INTRODUTTIVO ──
  function renderCover() {
    const answered = countAnswered();
    const draftNotice = answered > 0 ? `
      <div class="sv-draft-banner">
        <span>Hai una bozza salvata in locale (<strong>${answered}/12</strong> domande già compilate). Puoi riprendere da dove hai lasciato o ricominciare.</span>
        <button type="button" class="sv-review-edit-btn" id="svResetDraftBtn">Azzera bozza</button>
      </div>
    ` : "";

    return `
      <div class="sv-card-scroll">
        <div class="sv-cover-header">
          <div class="sv-cover-badges">
            <span class="sv-badge-primary">${esc(survey.badge)}</span>
            <span class="sv-badge-meta">${esc(survey.metaLine)}</span>
          </div>
          <h1 class="sv-cover-title">${esc(survey.title)}</h1>
          <div class="sv-cover-subtitle">${esc(survey.subtitle)}</div>
        </div>

        <div class="sv-cover-letter">
          <p class="sv-cover-salutation">${esc(survey.introSalutation)}</p>
          ${survey.introParagraphs.map(p => `<p>${esc(p)}</p>`).join("")}
        </div>

        <div class="sv-cover-callout">
          <strong>Indicazioni per la compilazione:</strong> ${esc(survey.howToAnswer.replace(/^Per rispondere:\s*/i, ""))}
        </div>
        ${draftNotice}
      </div>

      <div class="sv-card-footer">
        <div class="sv-footer-status">
          <span>${esc(survey.moduleLabel)} · ${esc(survey.faculty)}</span>
        </div>
        <button type="button" class="sv-btn sv-btn-accent" id="svStartBtn">
          ${answered > 0 ? "Riprendi la compilazione" : "Avvia la compilazione"}
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>
    `;
  }

  // ── RENDER DOMANDE (STEPS 1..12) ──
  function renderQuestionBody(q) {
    const a = getAns(q.id);

    if (q.type === "multi_group_radio") {
      return q.groups.map(g => {
        const isGrid = g.layout === "grid-2";
        const containerClass = isGrid ? "sv-options-grid-2" : "sv-options-pills";
        const otherVal = a[`${g.key}_other`] || "";
        return `
          <div class="sv-group-block">
            <span class="sv-group-label">${esc(g.label)}</span>
            <div class="${containerClass}">
              ${g.options.map(opt => {
                const checked = a[g.key] === opt.value;
                if (isGrid) {
                  return `
                    <label class="sv-opt-card ${checked ? "is-selected" : ""}">
                      <input type="radio" name="${q.id}_${g.key}" value="${esc(opt.value)}" ${checked ? "checked" : ""} data-mg-group="${g.key}">
                      <span style="flex:1;">
                        ${esc(opt.label)}
                        ${opt.hasOtherInput && checked ? `<input type="text" class="sv-inline-input" data-mg-other="${g.key}" value="${esc(otherVal)}" placeholder="${esc(opt.otherPlaceholder || "Specifica...")}">` : ""}
                      </span>
                    </label>
                  `;
                }
                return `
                  <label class="sv-opt-pill ${checked ? "is-selected" : ""}">
                    <input type="radio" name="${q.id}_${g.key}" value="${esc(opt.value)}" ${checked ? "checked" : ""} data-mg-group="${g.key}">
                    <span>${esc(opt.label)}</span>
                  </label>
                `;
              }).join("")}
            </div>
            ${!isGrid && g.options.some(o => o.hasOtherInput && a[g.key] === o.value)
              ? `<input type="text" class="sv-inline-input" style="max-width:360px;" data-mg-other="${g.key}" value="${esc(otherVal)}" placeholder="${esc(g.options.find(o => o.hasOtherInput).otherPlaceholder)}">`
              : ""}
          </div>
        `;
      }).join("");
    }

    if (q.type === "matrix_radio") {
      const bypassed = Boolean(q.bypassOption && a._bypass);
      return `
        <div class="sv-matrix-wrap ${bypassed ? "is-dimmed" : ""}">
          <table class="sv-matrix-table">
            <thead>
              <tr>
                <th>${esc(q.rowHeader)}</th>
                ${q.columns.map(col => `<th>${esc(col)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${q.rows.map(row => `
                <tr>
                  <td>${esc(row.label)}</td>
                  ${q.columns.map((col, cIdx) => {
                    const checked = !bypassed && a[row.key] === col;
                    return `
                      <td>
                        <label class="sv-matrix-radio-cell" title="${esc(col)}">
                          <input type="radio" name="${q.id}_${row.key}" value="${esc(col)}" data-matrix-row="${row.key}" ${checked ? "checked" : ""}>
                        </label>
                      </td>
                    `;
                  }).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        ${q.bypassOption ? `
          <div class="sv-bypass-row">
            <label class="sv-opt-card is-exclusive ${bypassed ? "is-selected" : ""}" style="flex:1;">
              <input type="checkbox" data-matrix-bypass="1" ${bypassed ? "checked" : ""}>
              <span>${esc(q.bypassOption.label)}</span>
            </label>
          </div>
        ` : ""}
        ${q.optionalRef ? `
          <div class="sv-optional-box">
            <label class="sv-field-label">${esc(q.optionalRef.label)}</label>
            <div class="sv-optional-row">
              <select class="sv-select" data-ref-area="1">
                <option value="">Area A–G</option>
                ${q.optionalRef.areas.map(ar => `<option value="${ar}" ${a._refArea === ar ? "selected" : ""}>Area ${ar}</option>`).join("")}
              </select>
              <input type="text" class="sv-text-input" data-ref-struct="1" value="${esc(a._refStruct || "")}" placeholder="${esc(q.optionalRef.placeholder)}">
            </div>
          </div>
        ` : ""}
        ${q.optionalTextarea ? `
          <div class="sv-optional-box">
            <label class="sv-field-label">${esc(q.optionalTextarea.label)}</label>
            <textarea class="sv-textarea" data-matrix-trace="1" placeholder="${esc(q.optionalTextarea.placeholder)}">${esc(a._trace || "")}</textarea>
          </div>
        ` : ""}
      `;
    }

    if (q.type === "episode_open") {
      const hasAlt = Boolean(a.alternative);
      return `
        <div class="${hasAlt ? "sv-matrix-wrap is-dimmed" : ""}" style="${hasAlt ? "border:none;background:transparent;" : ""}">
          <div class="sv-group-block">
            <span class="sv-group-label">${esc(q.phaseLabel)}</span>
            <div class="sv-options-pills">
              ${q.phases.map(ph => `
                <label class="sv-opt-pill ${!hasAlt && a.phase === ph ? "is-selected" : ""}">
                  <input type="radio" name="${q.id}_phase" value="${esc(ph)}" data-ep-phase="1" ${!hasAlt && a.phase === ph ? "checked" : ""}>
                  <span>${esc(ph)}</span>
                </label>
              `).join("")}
            </div>
          </div>
          <div class="sv-group-block">
            <label class="sv-field-label">${esc(q.textLabel)}</label>
            <textarea class="sv-textarea" style="min-height:96px;" data-ep-text="1" placeholder="${esc(q.textPlaceholder)}">${esc(a.text || "")}</textarea>
          </div>
        </div>
        <div class="sv-bypass-row">
          ${q.alternatives.map(alt => `
            <label class="sv-opt-card is-exclusive ${a.alternative === alt.value ? "is-selected" : ""}" style="flex:1; min-width:240px;">
              <input type="radio" name="${q.id}_alt" value="${esc(alt.value)}" data-ep-alt="1" ${a.alternative === alt.value ? "checked" : ""}>
              <span>${esc(alt.label)}</span>
            </label>
          `).join("")}
        </div>
      `;
    }

    if (q.type === "multi_select_capped") {
      const selected = Array.isArray(a.selected) ? a.selected : [];
      const hasExclusive = selected.some(v => {
        const o = q.options.find(x => x.value === v);
        return o && o.exclusive;
      });
      const normalCount = hasExclusive ? 0 : selected.length;
      const normalOpts = q.options.filter(o => !o.exclusive);
      const exclOpts = q.options.filter(o => o.exclusive);

      return `
        <div class="sv-options-grid-2">
          ${normalOpts.map(opt => {
            const isSel = selected.includes(opt.value);
            const atCap = !isSel && !hasExclusive && normalCount >= q.maxSelect;
            return `
              <label class="sv-opt-card ${isSel ? "is-selected" : ""} ${atCap ? "is-disabled" : ""}">
                <input type="checkbox" value="${esc(opt.value)}" data-ms-opt="normal" ${isSel ? "checked" : ""}>
                <span style="flex:1;">
                  ${esc(opt.label)}
                  ${opt.hasOtherInput && isSel ? `<input type="text" class="sv-inline-input" data-ms-other="1" value="${esc(a.otherText || "")}" placeholder="${esc(opt.otherPlaceholder || "Specifica...")}">` : ""}
                </span>
              </label>
            `;
          }).join("")}
        </div>
        <div class="sv-bypass-row">
          ${exclOpts.map(opt => {
            const isSel = selected.includes(opt.value);
            return `
              <label class="sv-opt-card is-exclusive ${isSel ? "is-selected" : ""}" style="flex:1; min-width:210px;">
                <input type="checkbox" value="${esc(opt.value)}" data-ms-opt="exclusive" ${isSel ? "checked" : ""}>
                <span>${esc(opt.label)}</span>
              </label>
            `;
          }).join("")}
        </div>
      `;
    }

    if (q.type === "radio_with_open") {
      const normalOpts = q.options.filter(o => !o.isNoReferral);
      const bypassOpts = q.options.filter(o => o.isNoReferral);
      return `
        <div class="sv-options-grid-2">
          ${normalOpts.map(opt => {
            const isSel = a.choice === opt.value;
            return `
              <label class="sv-opt-card ${isSel ? "is-selected" : ""}">
                <input type="radio" name="${q.id}_choice" value="${esc(opt.value)}" data-rwo-choice="1" ${isSel ? "checked" : ""}>
                <span style="flex:1;">
                  ${esc(opt.label)}
                  ${opt.hasOtherInput && isSel ? `<input type="text" class="sv-inline-input" data-rwo-other="1" value="${esc(a.otherText || "")}" placeholder="${esc(opt.otherPlaceholder || "Specifica...")}">` : ""}
                </span>
              </label>
            `;
          }).join("")}
        </div>
        <div class="sv-bypass-row">
          ${bypassOpts.map(opt => {
            const isSel = a.choice === opt.value;
            return `
              <label class="sv-opt-card is-exclusive ${isSel ? "is-selected" : ""}" style="flex:1; min-width:220px;">
                <input type="radio" name="${q.id}_choice" value="${esc(opt.value)}" data-rwo-choice="1" ${isSel ? "checked" : ""}>
                <span>${esc(opt.label)}</span>
              </label>
            `;
          }).join("")}
        </div>
        <div class="sv-optional-box">
          <label class="sv-field-label">${esc(q.openLabel)}</label>
          <input type="text" class="sv-text-input" data-rwo-open="1" value="${esc(a.openText || "")}" placeholder="${esc(q.openPlaceholder)}">
        </div>
      `;
    }

    if (q.type === "family_ab") {
      const partADisablesB = q.partAOptions.some(o => o.value === a.partA && o.disablesPartB);
      const partB = Array.isArray(a.partB) ? a.partB : [];
      return `
        <div class="sv-options-grid-2">
          ${q.partAOptions.map(opt => {
            const isSel = a.partA === opt.value;
            return `
              <label class="sv-opt-card ${opt.disablesPartB ? "is-exclusive" : ""} ${isSel ? "is-selected" : ""}">
                <input type="radio" name="${q.id}_partA" value="${esc(opt.value)}" data-fam-a="1" ${isSel ? "checked" : ""}>
                <span>${esc(opt.label)}</span>
              </label>
            `;
          }).join("")}
        </div>
        <div class="sv-divider-label">${esc(q.partBLabel)}</div>
        <div class="sv-options-pills ${partADisablesB ? "sv-matrix-wrap is-dimmed" : ""}" style="${partADisablesB ? "border:none;background:transparent;pointer-events:none;" : ""}">
          ${q.partBOptions.map(opt => {
            const isSel = !partADisablesB && partB.includes(opt.value);
            return `
              <label class="sv-opt-card ${opt.exclusive ? "is-exclusive" : ""} ${isSel ? "is-selected" : ""}" style="padding:0.48rem 0.8rem;">
                <input type="checkbox" value="${esc(opt.value)}" data-fam-b="${opt.exclusive ? "exclusive" : "normal"}" ${isSel ? "checked" : ""}>
                <span>
                  ${esc(opt.label)}
                  ${opt.hasOtherInput && isSel ? `<input type="text" class="sv-inline-input" style="min-width:170px;" data-fam-b-other="1" value="${esc(a.partBOther || "")}" placeholder="${esc(opt.otherPlaceholder)}">` : ""}
                </span>
              </label>
            `;
          }).join("")}
        </div>
      `;
    }

    if (q.type === "priority_rank") {
      const bypassed = Boolean(a._bypass);
      return `
        <div class="sv-matrix-wrap ${bypassed ? "is-dimmed" : ""}">
          <table class="sv-matrix-table">
            <thead>
              <tr>
                <th>${esc(q.rowHeader)}</th>
                <th style="width:120px;">Priorità 1</th>
                <th style="width:120px;">Priorità 2 (fac.)</th>
              </tr>
            </thead>
            <tbody>
              ${q.rows.map(row => `
                <tr>
                  <td>${esc(row.label)}</td>
                  <td>
                    <label class="sv-matrix-radio-cell" title="Priorità 1">
                      <input type="radio" name="${q.id}_p1" value="${esc(row.key)}" data-rank-col="p1" ${!bypassed && a.p1 === row.key ? "checked" : ""}>
                    </label>
                  </td>
                  <td>
                    <label class="sv-matrix-radio-cell" title="Priorità 2">
                      <input type="radio" name="${q.id}_p2" value="${esc(row.key)}" data-rank-col="p2" ${!bypassed && a.p2 === row.key ? "checked" : ""}>
                    </label>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="sv-bypass-row">
          <label class="sv-opt-card is-exclusive ${bypassed ? "is-selected" : ""}" style="flex:1;">
            <input type="checkbox" data-rank-bypass="1" ${bypassed ? "checked" : ""}>
            <span>${esc(q.bypassOption.label)}</span>
          </label>
        </div>
      `;
    }

    if (q.type === "open_with_bypass") {
      const bypassed = Boolean(a._bypass);
      return `
        <div class="${bypassed ? "sv-matrix-wrap is-dimmed" : ""}" style="${bypassed ? "border:none;background:transparent;" : ""}">
          <textarea class="sv-textarea" style="min-height:130px;" data-owb-text="1" placeholder="${esc(q.placeholder)}">${esc(a.text || "")}</textarea>
        </div>
        <div class="sv-bypass-row">
          <label class="sv-opt-card is-exclusive ${bypassed ? "is-selected" : ""}" style="flex:1;">
            <input type="checkbox" data-owb-bypass="1" ${bypassed ? "checked" : ""}>
            <span>${esc(q.bypassOption.label)}</span>
          </label>
        </div>
      `;
    }

    if (q.type === "final_eval_ab") {
      const partB = a.partB || {};
      return `
        <div class="sv-group-block">
          <div class="sv-options-pills">
            ${q.partAOptions.map(opt => `
              <label class="sv-opt-pill ${a.partA === opt.value ? "is-selected" : ""}">
                <input type="radio" name="${q.id}_partA" value="${esc(opt.value)}" data-fe-a="1" ${a.partA === opt.value ? "checked" : ""}>
                <span>${esc(opt.label)}</span>
              </label>
            `).join("")}
          </div>
        </div>
        <div class="sv-divider-label">${esc(q.partBLabel)} <span style="font-weight:500;color:var(--sv-text-muted);font-size:0.75rem;margin-left:6px;">(${esc(q.partBScaleNote)})</span></div>
        <div class="sv-matrix-wrap">
          <table class="sv-matrix-table">
            <thead>
              <tr>
                <th>Ambito</th>
                ${q.partBColumns.map(col => `<th style="width:58px;">${esc(col)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${q.partBRows.map(row => `
                <tr>
                  <td>${esc(row.label)}</td>
                  ${q.partBColumns.map(col => `
                    <td>
                      <label class="sv-matrix-radio-cell" title="${esc(col)}">
                        <input type="radio" name="${q.id}_b_${row.key}" value="${esc(col)}" data-fe-b="${row.key}" ${partB[row.key] === col ? "checked" : ""}>
                      </label>
                    </td>
                  `).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="sv-optional-box">
          <label class="sv-field-label">${esc(q.commentLabel)}</label>
          <input type="text" class="sv-text-input" data-fe-comment="1" value="${esc(a.comment || "")}" placeholder="${esc(q.commentPlaceholder)}">
        </div>
      `;
    }

    if (q.type === "commitment_90d") {
      const hasAlt = Boolean(a.alternative);
      return `
        <div class="sv-commit-grid ${hasAlt ? "sv-matrix-wrap is-dimmed" : ""}" style="${hasAlt ? "border:none;background:transparent;" : ""}">
          ${q.fields.map(f => `
            <div>
              <label class="sv-field-label">${esc(f.label)}</label>
              <input type="text" class="sv-text-input" data-c90-field="${f.key}" value="${esc(a[f.key] || "")}" placeholder="${esc(f.placeholder)}">
            </div>
          `).join("")}
        </div>
        <div class="sv-bypass-row">
          ${q.alternatives.map(alt => `
            <label class="sv-opt-card is-exclusive ${a.alternative === alt.value ? "is-selected" : ""}" style="flex:1; min-width:240px;">
              <input type="radio" name="${q.id}_alt" value="${esc(alt.value)}" data-c90-alt="1" ${a.alternative === alt.value ? "checked" : ""}>
              <span>${esc(alt.label)}</span>
            </label>
          `).join("")}
        </div>
      `;
    }

    return "";
  }

  function renderQuestionStep(q) {
    const isLast = currentStep === survey.questions.length;
    const a = getAns(q.id);
    let capBadge = "";
    if (q.type === "multi_select_capped") {
      const sel = Array.isArray(a.selected) ? a.selected : [];
      const hasExcl = sel.some(v => (q.options.find(o => o.value === v) || {}).exclusive);
      const count = hasExcl ? 0 : sel.length;
      capBadge = `<span class="sv-cap-counter ${count >= q.maxSelect ? "is-full" : ""}">${hasExcl ? "Opzione esclusiva" : `${count} / ${q.maxSelect} selezionate`}</span>`;
    }

    return `
      <div class="sv-card-scroll">
        <div class="sv-q-head">
          <div class="sv-q-top-row">
            <div class="sv-q-num-badge">
              <span class="sv-q-num">DOMANDA ${q.num}</span>
              <span class="sv-q-rule">${esc(q.rule)}</span>
            </div>
            ${capBadge}
          </div>
          <h2 class="sv-q-title">${esc(q.title)}</h2>
          <p class="sv-q-prompt">${esc(q.prompt)}</p>
        </div>

        ${renderQuestionBody(q)}
        ${q.note ? `<div class="sv-note-box">${esc(q.note)}</div>` : ""}
      </div>

      <div class="sv-card-footer">
        <button type="button" class="sv-btn sv-btn-ghost" id="svPrevBtn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          ${currentStep === 1 ? "Introduzione" : "Indietro"}
        </button>

        <div class="sv-footer-status" id="svFooterStatus">
          ${isQuestionAnswered(q) ? "✓ Risposta registrata in bozza" : "Compila per procedere (salvataggio automatico)"}
        </div>

        <button type="button" class="sv-btn ${isLast ? "sv-btn-accent" : "sv-btn-primary"}" id="svNextBtn">
          ${isLast ? "Riepilogo e Invio" : "Avanti"}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>
    `;
  }

  // ── RENDER STEP 13: RIEPILOGO ──
  function renderReviewStep() {
    const answered = countAnswered();
    const total = survey.questions.length;
    const missing = total - answered;

    return `
      <div class="sv-card-scroll">
        <div class="sv-q-head">
          <div class="sv-q-top-row">
            <div class="sv-q-num-badge">
              <span class="sv-q-num">RIEPILOGO</span>
              <span class="sv-q-rule">Controlla le risposte prima della conferma finale</span>
            </div>
          </div>
          <h2 class="sv-q-title">Riepilogo della compilazione — ${esc(survey.title)}</h2>
          <p class="sv-q-prompt">Puoi modificare qualsiasi domanda con un clic prima di registrare l’invio anonimo.</p>
        </div>

        <div class="sv-summary-kpi-row">
          <div class="sv-kpi-card">
            <div class="sv-kpi-label">Completamento</div>
            <div class="sv-kpi-val">${answered} / ${total} domande</div>
          </div>
          <div class="sv-kpi-card">
            <div class="sv-kpi-label">Modulo Piattaforma</div>
            <div class="sv-kpi-val">${esc(survey.unitId.substring(0, 5))}</div>
          </div>
          <div class="sv-kpi-card">
            <div class="sv-kpi-label">Modalità Raccolta</div>
            <div class="sv-kpi-val" style="color:var(--sv-green-dark);">Anonima</div>
          </div>
        </div>

        <div class="sv-review-list">
          ${survey.questions.map((q, idx) => {
            const ok = isQuestionAnswered(q);
            return `
              <div class="sv-review-item ${ok ? "" : "is-empty"}">
                <div>
                  <div class="sv-review-q">${q.num}. ${esc(q.title)}</div>
                  <div class="sv-review-a">${esc(formatAnswerSummary(q))}</div>
                </div>
                <button type="button" class="sv-review-edit-btn" data-edit-step="${idx + 1}">Modifica</button>
              </div>
            `;
          }).join("")}
        </div>

        <div class="sv-note-box">${esc(survey.closingUsage)}</div>
      </div>

      <div class="sv-card-footer">
        <button type="button" class="sv-btn sv-btn-ghost" id="svPrevBtn">← Torna alla Domanda 12</button>
        <div class="sv-footer-status ${missing > 0 ? "is-warning" : ""}">
          ${missing > 0 ? `Attenzione: ${missing} ${missing === 1 ? "domanda non compilata" : "domande non compilate"} (puoi comunque confermare in modalità test)` : "✓ Tutte le 12 domande sono complete"}
        </div>
        <button type="button" class="sv-btn sv-btn-success" id="svSubmitBtn">
          Conferma e registra invio anonimo
        </button>
      </div>
    `;
  }

  // ── RENDER STEP 14: CONFERMA ──
  function renderSubmittedStep() {
    const dt = state.submittedAt ? new Date(state.submittedAt).toLocaleString("it-IT") : new Date().toLocaleString("it-IT");
    return `
      <div class="sv-card-scroll">
        <div class="sv-done-hero">
          <div class="sv-done-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2 class="sv-cover-title" style="margin-bottom:6px;">Survey completata e registrata</h2>
          <p class="sv-cover-subtitle" style="margin-bottom:14px;">${esc(survey.title)} · Modulo ${esc(survey.unitId.substring(0, 5))}</p>
          <p style="max-width:680px;margin:0 auto 14px;font-size:0.9rem;color:var(--sv-text-sec);line-height:1.6;">
            ${esc(survey.closingThanks)}
          </p>
          <div class="sv-note-box" style="max-width:720px;margin:0 auto;text-align:left;">
            <strong>Registrata il:</strong> ${esc(dt)} · <strong>Domande compilate:</strong> ${countAnswered()}/12.<br>
            ${esc(survey.closingUsage)}
          </div>

          <div class="sv-done-actions">
            <button type="button" class="sv-btn sv-btn-primary" id="svExportJsonBtn">Esporta riepilogo JSON</button>
            <button type="button" class="sv-btn sv-btn-ghost" id="svPrintBtn">Stampa / Salva PDF</button>
            <button type="button" class="sv-btn sv-btn-ghost" id="svRestartBtn">Compila di nuovo</button>
            <a href="${esc(returnTo)}" class="sv-btn sv-btn-accent">Torna alla piattaforma RADAR XLH →</a>
          </div>
        </div>
      </div>
    `;
  }

  // ── BIND INTERACTIVE HANDLERS ──
  function bindEvents() {
    const card = document.getElementById("svCard");

    if (currentStep === 0) {
      card.querySelector("#svStartBtn")?.addEventListener("click", () => goToStep(1));
      card.querySelector("#svResetDraftBtn")?.addEventListener("click", () => {
        state = defaultState();
        saveState();
        render();
      });
      return;
    }

    if (currentStep >= 1 && currentStep <= survey.questions.length) {
      const q = survey.questions[currentStep - 1];
      const a = getAns(q.id);

      // 1. multi_group_radio
      card.querySelectorAll("[data-mg-group]").forEach(inp => {
        inp.addEventListener("change", () => {
          a[inp.dataset.mgGroup] = inp.value;
          saveState();
          render();
        });
      });
      card.querySelectorAll("[data-mg-other]").forEach(inp => {
        inp.addEventListener("input", () => {
          a[`${inp.dataset.mgOther}_other`] = inp.value;
          saveState();
        });
      });

      // 2. matrix_radio
      card.querySelectorAll("[data-matrix-row]").forEach(inp => {
        inp.addEventListener("change", () => {
          a._bypass = false;
          a[inp.dataset.matrixRow] = inp.value;
          saveState();
          render();
        });
      });
      card.querySelector("[data-matrix-bypass]")?.addEventListener("change", (e) => {
        a._bypass = e.target.checked;
        if (a._bypass) {
          q.rows.forEach(r => { delete a[r.key]; });
        }
        saveState();
        render();
      });
      card.querySelector("[data-ref-area]")?.addEventListener("change", (e) => {
        a._refArea = e.target.value;
        saveState();
      });
      card.querySelector("[data-ref-struct]")?.addEventListener("input", (e) => {
        a._refStruct = e.target.value;
        saveState();
      });
      card.querySelector("[data-matrix-trace]")?.addEventListener("input", (e) => {
        a._trace = e.target.value;
        saveState();
      });

      // 3. episode_open
      card.querySelectorAll("[data-ep-phase]").forEach(inp => {
        inp.addEventListener("change", () => {
          delete a.alternative;
          a.phase = inp.value;
          saveState();
          render();
        });
      });
      card.querySelector("[data-ep-text]")?.addEventListener("input", (e) => {
        if (e.target.value.trim().length > 0 && a.alternative) {
          delete a.alternative;
          a.text = e.target.value;
          saveState();
          render();
          return;
        }
        a.text = e.target.value;
        saveState();
        updateFooterStatus(q);
      });
      card.querySelectorAll("[data-ep-alt]").forEach(inp => {
        inp.addEventListener("change", () => {
          a.alternative = inp.value;
          delete a.phase;
          a.text = "";
          saveState();
          render();
        });
      });

      // 4. multi_select_capped
      card.querySelectorAll("[data-ms-opt]").forEach(inp => {
        inp.addEventListener("change", () => {
          let sel = Array.isArray(a.selected) ? [...a.selected] : [];
          const isExcl = inp.dataset.msOpt === "exclusive";
          if (inp.checked) {
            if (isExcl) {
              sel = [inp.value];
              a.otherText = "";
            } else {
              // Rimuovi eventuali esclusive
              sel = sel.filter(v => !(q.options.find(o => o.value === v) || {}).exclusive);
              if (sel.length < q.maxSelect && !sel.includes(inp.value)) {
                sel.push(inp.value);
              }
            }
          } else {
            sel = sel.filter(v => v !== inp.value);
          }
          a.selected = sel;
          saveState();
          render();
        });
      });
      card.querySelector("[data-ms-other]")?.addEventListener("input", (e) => {
        a.otherText = e.target.value;
        saveState();
      });

      // 5. radio_with_open
      card.querySelectorAll("[data-rwo-choice]").forEach(inp => {
        inp.addEventListener("change", () => {
          a.choice = inp.value;
          saveState();
          render();
        });
      });
      card.querySelector("[data-rwo-other]")?.addEventListener("input", (e) => {
        a.otherText = e.target.value;
        saveState();
      });
      card.querySelector("[data-rwo-open]")?.addEventListener("input", (e) => {
        a.openText = e.target.value;
        saveState();
      });

      // 6. family_ab
      card.querySelectorAll("[data-fam-a]").forEach(inp => {
        inp.addEventListener("change", () => {
          a.partA = inp.value;
          const opt = q.partAOptions.find(o => o.value === inp.value);
          if (opt && opt.disablesPartB) {
            a.partB = [];
            a.partBOther = "";
          }
          saveState();
          render();
        });
      });
      card.querySelectorAll("[data-fam-b]").forEach(inp => {
        inp.addEventListener("change", () => {
          let sel = Array.isArray(a.partB) ? [...a.partB] : [];
          const isExcl = inp.dataset.famB === "exclusive";
          if (inp.checked) {
            if (isExcl) {
              sel = [inp.value];
              a.partBOther = "";
            } else {
              sel = sel.filter(v => !(q.partBOptions.find(o => o.value === v) || {}).exclusive);
              if (!sel.includes(inp.value)) sel.push(inp.value);
            }
          } else {
            sel = sel.filter(v => v !== inp.value);
          }
          a.partB = sel;
          saveState();
          render();
        });
      });
      card.querySelector("[data-fam-b-other]")?.addEventListener("input", (e) => {
        a.partBOther = e.target.value;
        saveState();
      });

      // 7. priority_rank (enforce distinct rows for p1 & p2)
      card.querySelectorAll("[data-rank-col]").forEach(inp => {
        inp.addEventListener("change", () => {
          a._bypass = false;
          const col = inp.dataset.rankCol;
          const otherCol = col === "p1" ? "p2" : "p1";
          a[col] = inp.value;
          if (a[otherCol] === inp.value) {
            delete a[otherCol];
          }
          saveState();
          render();
        });
      });
      card.querySelector("[data-rank-bypass]")?.addEventListener("change", (e) => {
        a._bypass = e.target.checked;
        if (a._bypass) {
          delete a.p1;
          delete a.p2;
        }
        saveState();
        render();
      });

      // 8. open_with_bypass
      card.querySelector("[data-owb-text]")?.addEventListener("input", (e) => {
        if (e.target.value.trim().length > 0 && a._bypass) {
          a._bypass = false;
          a.text = e.target.value;
          saveState();
          render();
          return;
        }
        a.text = e.target.value;
        saveState();
        updateFooterStatus(q);
      });
      card.querySelector("[data-owb-bypass]")?.addEventListener("change", (e) => {
        a._bypass = e.target.checked;
        if (a._bypass) a.text = "";
        saveState();
        render();
      });

      // 9. final_eval_ab
      card.querySelectorAll("[data-fe-a]").forEach(inp => {
        inp.addEventListener("change", () => {
          a.partA = inp.value;
          saveState();
          render();
        });
      });
      card.querySelectorAll("[data-fe-b]").forEach(inp => {
        inp.addEventListener("change", () => {
          if (!a.partB) a.partB = {};
          a.partB[inp.dataset.feB] = inp.value;
          saveState();
          updateFooterStatus(q);
        });
      });
      card.querySelector("[data-fe-comment]")?.addEventListener("input", (e) => {
        a.comment = e.target.value;
        saveState();
      });

      // 10. commitment_90d
      card.querySelectorAll("[data-c90-field]").forEach(inp => {
        inp.addEventListener("input", () => {
          if (inp.value.trim().length > 0 && a.alternative) {
            delete a.alternative;
            a[inp.dataset.c90Field] = inp.value;
            saveState();
            render();
            return;
          }
          a[inp.dataset.c90Field] = inp.value;
          saveState();
          updateFooterStatus(q);
        });
      });
      card.querySelectorAll("[data-c90-alt]").forEach(inp => {
        inp.addEventListener("change", () => {
          a.alternative = inp.value;
          q.fields.forEach(f => { a[f.key] = ""; });
          saveState();
          render();
        });
      });

      // Navigation buttons
      card.querySelector("#svPrevBtn")?.addEventListener("click", () => goToStep(currentStep - 1));
      card.querySelector("#svNextBtn")?.addEventListener("click", () => goToStep(currentStep + 1));
      return;
    }

    if (currentStep === survey.questions.length + 1) {
      card.querySelectorAll("[data-edit-step]").forEach(btn => {
        btn.addEventListener("click", () => goToStep(parseInt(btn.dataset.editStep, 10)));
      });
      card.querySelector("#svPrevBtn")?.addEventListener("click", () => goToStep(survey.questions.length));
      card.querySelector("#svSubmitBtn")?.addEventListener("click", () => {
        state.submitted = true;
        state.submittedAt = new Date().toISOString();
        saveState();
        goToStep(14);
      });
      return;
    }

    if (currentStep === 14) {
      card.querySelector("#svExportJsonBtn")?.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `RADAR_XLH_Survey_${surveyKey}_${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
      });
      card.querySelector("#svPrintBtn")?.addEventListener("click", () => window.print());
      card.querySelector("#svRestartBtn")?.addEventListener("click", () => {
        state = defaultState();
        saveState();
        goToStep(0);
      });
    }
  }

  function updateFooterStatus(q) {
    const el = document.getElementById("svFooterStatus");
    if (!el) return;
    el.textContent = isQuestionAnswered(q)
      ? "✓ Risposta registrata in bozza"
      : "Compila per procedere (salvataggio automatico)";
    renderProgress();
  }

  function goToStep(step) {
    currentStep = Math.max(0, Math.min(14, step));
    render();
  }

  function render() {
    renderProgress();
    const card = document.getElementById("svCard");
    if (currentStep === 0) {
      card.innerHTML = renderCover();
    } else if (currentStep >= 1 && currentStep <= survey.questions.length) {
      card.innerHTML = renderQuestionStep(survey.questions[currentStep - 1]);
    } else if (currentStep === survey.questions.length + 1) {
      card.innerHTML = renderReviewStep();
    } else {
      card.innerHTML = renderSubmittedStep();
    }
    const scrollBox = card.querySelector(".sv-card-scroll");
    if (scrollBox) scrollBox.scrollTop = 0;
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initChrome();
    render();
  });
})();
