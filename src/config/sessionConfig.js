export const studyIds = [
  'initial',
  'after-safe',
  'full-feedback',
  'full-communication'
];
export const parseSession = (search) => {
  const p = new URLSearchParams(search);
  const condition = p.get('condition') || '1';
  const study = p.get('study') || 'initial';
  const errors = [];
  if (!['1', '2', '3'].includes(condition))
    errors.push('Unknown condition. Use condition=1, 2 or 3.');
  if (!studyIds.includes(study)) errors.push('Unknown study format.');
  if (p.has('version') || p.has('instructor'))
    errors.push(
      'This project uses condition and study, not the old version/instructor parameters.'
    );
  ['condition', 'study', 'examples', 'preview', 'mode'].forEach((k) => {
    if (p.getAll(k).length > 1) errors.push('Repeated parameter: ' + k);
  });
  if (p.has('examples') && !['0', '1'].includes(p.get('examples')))
    errors.push('examples must be 0 or 1.');
  if (p.has('preview') && !['0', '1'].includes(p.get('preview')))
    errors.push('preview must be 0 or 1.');
  if (p.has('mode') && !['directLink', 'prolific'].includes(p.get('mode')))
    errors.push('mode must be directLink or prolific.');
  const norming = ['initial', 'after-safe'].includes(study);
  if (!norming && p.has('examples'))
    errors.push(
      'The examples option is only available in the norming formats.'
    );
  const examplesEnabled = norming && p.get('examples') !== '0';
  // Bare URLs are previews; participant URLs must explicitly select a mode.
  const preview = p.get('preview') === '1' || !p.has('mode');
  return Object.freeze({
    condition,
    study,
    norming,
    examplesEnabled,
    preview,
    mode: preview ? 'debug' : p.get('mode'),
    errors,
    versionId:
      condition +
      '_' +
      study +
      (norming ? (examplesEnabled ? '_examples' : '_no-examples') : '')
  });
};
export const session = parseSession(window.location.search);
