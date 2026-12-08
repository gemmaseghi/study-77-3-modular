export const materialIssues = (session, content, plan) => {
  const issues = [];
  if (content.condition.pages.length < 1)
    issues.push('Provide at least one instruction page.');

  const instructionIds = content.condition.pages.map(page => page.id);

  if (new Set(instructionIds).size !== instructionIds.length)
    issues.push('Instruction page IDs must be unique.');
  if (content.trials.length !== 22) issues.push('Provide exactly 22 trials.');
  if (content.examples.length !== 3)
    issues.push('Provide exactly three examples.');
  if (
    content.trials.filter((t) => t.safe).length !== 8 ||
    content.trials.some((t, i) => t.safe !== i < 8)
  )
    issues.push('The first eight trials must be the safe block.');
  if (
    !content.trials[8] ||
    !content.trials[8].critical ||
    content.trials.slice(0, 8).some((t) => t.critical)
  )
    issues.push(
      'Mark trial 9 as the first critical trial, after the safe block.'
    );
  const ids = [...content.trials, ...content.examples].map((t) => t.id);
  if (new Set(ids).size !== ids.length)
    issues.push('Trial and example IDs must be unique.');
  plan.forEach((step) => {
    if (step.kind === 'instruction') {
      if (!step.page.ready || !step.page.paragraphs.some((p) => p.trim()))
        issues.push(step.id + ': edit the page and set ready: true.');
    }
    if (step.kind === 'prediction') {
      if (!step.trial.ready || !step.trial.image)
        issues.push(
          step.trial.id + ': provide a marked-path image and set ready: true.'
        );
      if (step.feedback && !Number.isFinite(step.trial.correctScore))
        issues.push(step.trial.id + ': enter a finite correctScore.');
    }
    if (
      step.kind === 'message' &&
      (!content.communication.ready ||
        !content.communication.paragraphs.some((p) => p.trim()))
    )
      issues.push(
        'Edit the other player’s message and set communication.ready: true.'
      );
  });
  return [...new Set(issues)];
};
export const validateSubmission = (rows, plan) => {
  if (!Array.isArray(rows) || !rows.length) return false;
  const expected = {
    score_prediction: 'prediction',
    score_feedback: 'feedback',
    confidence_response: 'confidence',
    rules_summary: 'summary',
    player_reply: 'reply',
    questionnaire: 'questionnaire',
    instruction_page: 'instruction',
    message_opened: 'message-intro',
    message_read: 'message'
  };
  return Object.entries(expected).every(
    ([type, kind]) =>
      rows.filter((r) => r.trial_type === type).length ===
      plan.filter((s) => s.kind === kind).length
  );
};
