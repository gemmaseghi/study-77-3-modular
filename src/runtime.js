import { session } from './config/sessionConfig';
import { contentRevision } from './content/settings';
import { prepareTextForStorage } from './textStorage';
export const sessionKey =
  window.crypto && window.crypto.randomUUID
    ? window.crypto.randomUUID()
    : Date.now() + '-' + Math.random().toString(36).slice(2);
export const metadata = {
  experiment_version: session.versionId,
  instruction_condition: session.condition,
  study_format: session.study,
  examples_enabled: session.examplesEnabled,
  preview_mode: session.preview,
  collection_mode: session.mode,
  session_key: sessionKey,
  content_revision: contentRevision,
  code_revision: process.env.VUE_APP_BUILD_SHA || 'modular-v1-2026-12-05',
  logging_schema: 'modular-1'
};
// Holds only responses already saved successfully; used to display feedback.
export const predictions = {};
export const normalizeRows = (rows) => {
  if (
    !Array.isArray(rows) ||
    rows.some((r) => !r || typeof r !== 'object' || Array.isArray(r))
  )
    throw new Error('Expected an array of result objects.');
  const clean = rows.map(prepareTextForStorage);
  const keys = [...new Set(clean.flatMap((r) => Object.keys(r)))];
  return clean.map((r) =>
    Object.fromEntries(
      keys.map((k) => [
        k,
        r[k] === undefined || r[k] === null
          ? 'NA'
          : typeof r[k] === 'object'
          ? JSON.stringify(r[k])
          : r[k]
      ])
    )
  );
};
export const installLogging = (magpie) => {
  if (magpie._modularLogging) return;
  magpie._modularLogging = true;
  // Magpie's no-socket proxy warns even on ordinary nextScreen/getAllData reads.
  // A local inert state keeps preview truly offline without hiding other errors.
  if (session.preview) {
    magpie.socket = { state: 'OFFLINE', participants: [] };
    if (String(magpie.warning || '').includes('no socket URL is set')) magpie.warning = null;
  }
  let sequence = 0;
  const add = magpie.addTrialData.bind(magpie);
  magpie.addTrialData = (row) =>
    add(
      prepareTextForStorage({
        ...metadata,
        timestamp_ms: Date.now(),
        session_elapsed_ms: performance.now(),
        event_sequence: ++sequence,
        ...row
      })
    );
  const get = magpie.getAllData.bind(magpie);
  magpie.getAllData = () => normalizeRows(get());
  magpie.addExpData(metadata);
};
export const csvText = (rows) => {
  const normalized = normalizeRows(rows);
  if (!normalized.length) return '';
  const keys = Object.keys(normalized[0]);
  const quote = (value) => '"' + String(value).replace(/"/g, '""') + '"';
  return [
    keys.map(quote).join(','),
    ...normalized.map((r) => keys.map((k) => quote(r[k])).join(','))
  ].join('\r\n');
};
export const download = (name, data, type) => {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
