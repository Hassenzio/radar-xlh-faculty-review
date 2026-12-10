/**
 * Persistenza minima e versionata della sessione in localStorage.
 * Nessun dato di pazienti o tracciamento esterno.
 * Se lo storage non è disponibile, segnala il fallback «Il percorso resta disponibile in questa scheda».
 */

import { CASE_VERSION, FLOW_SEQUENCE } from './caseData.js';

const STORAGE_KEY = 'radar_xlh_fascicolo_session_v1';

export function isStorageAvailable() {
  try {
    const testKey = '__radar_xlh_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function loadSession() {
  if (!isStorageAvailable()) {
    return { status: 'unavailable', state: null };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { status: 'empty', state: null };
    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== 'object') {
      return { status: 'incompatible', state: null };
    }
    if (parsed.version !== CASE_VERSION || !FLOW_SEQUENCE.includes(parsed.currentNode)) {
      return { status: 'incompatible', state: null };
    }
    return { status: 'ok', state: parsed };
  } catch {
    return { status: 'incompatible', state: null };
  }
}

export function saveSession(state) {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearSession() {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
