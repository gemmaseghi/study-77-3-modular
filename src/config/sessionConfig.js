export const studyIds = ['initial', 'full-feedback', 'full-communication'];
export const parseSession = (search) => {
  const p = new URLSearchParams(search);
  const condition = p.get('condition') || '1';
  const study = p.get('study') || 'initial';
  const errors = [];
  if (!['1', '2', '3'].includes(condition)) errors.push('Use condition=1, 2 or 3.');
  if (!studyIds.includes(study)) errors.push('Use study=initial, full-feedback or full-communication.');
  if (p.has('examples') && p.get('examples') !== '1') errors.push('The three examples are required.');
  if (p.has('version') || p.has('instructor')) errors.push('Use condition, not version or instructor.');
  if (p.has('mode') && !['directLink', 'prolific'].includes(p.get('mode'))) errors.push('Invalid collection mode.');
  if (p.has('preview') && !['0', '1'].includes(p.get('preview'))) errors.push('Use preview=0 or 1.');
  ['condition', 'study', 'examples', 'mode', 'preview'].forEach(key => {
    if (p.getAll(key).length > 1) errors.push('Repeated parameter: ' + key);
  });
  const preview = p.get('preview') === '1' || !p.has('mode');
  return Object.freeze({ condition, study, errors, preview, norming: study === 'initial',
    examplesEnabled: true, mode: preview ? 'debug' : p.get('mode'),
    versionId: 'parity_' + study + '_' + condition });
};
export const session = parseSession(window.location.search);
