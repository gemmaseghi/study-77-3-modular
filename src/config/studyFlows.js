// Rearrange blocks here; component code stays shared.
export const studyFlows = {
  initial: [
    'instructions',
    'initial-slider',
    'examples',
    'summary',
    'questionnaire'
  ],
  'after-safe': [
    'instructions',
    'initial-slider',
    'safe-trials',
    'examples',
    'summary',
    'questionnaire'
  ],
  'full-feedback': [
    'instructions',
    'initial-slider',
    'all-feedback-trials',
    'summary',
    'questionnaire'
  ],
  'full-communication': [
    'instructions',
    'initial-slider',
    'safe-trials',
    'communication',
    'remaining-no-feedback-trials',
    'summary',
    'questionnaire'
  ]
};
export const questionnairePages = (session) => {
  const pages = ['common'];
  if (!session.norming && session.condition !== '1') pages.push('unexpected');
  pages.push('combination');
  if (session.study === 'full-communication') pages.push('message-evaluation');
  if (
    session.norming ||
    session.study === 'full-communication' ||
    session.condition !== '1'
  )
    pages.push('meta');
  return pages;
};
export const makePlan = (session, content) => {
  const steps = [];
  const add = (kind, id, extra = {}) => steps.push({ kind, id, ...extra });
  const trialBlock = (trials, feedback) =>
    trials.forEach((trial) => {
      const round = content.trials.findIndex((t) => t.id === trial.id) + 1;
      add('prediction', trial.id + '_prediction', {
        trial,
        round,
        total:
          session.study === 'after-safe'
            ? content.trials.filter((t) => t.safe).length
            : content.trials.length,
        feedback,
        example: false
      });
      if (feedback) add('feedback', trial.id + '_feedback', { trial, round });
      add('confidence', trial.id + '_confidence', {
        trial,
        round,
        occasion: 'after_trial'
      });
    });
  (studyFlows[session.study] || []).forEach((block) => {
    switch (block) {
      case 'instructions':
        content.condition.pages.forEach((page) =>
          add('instruction', page.id, { page })
        );
        break;
      case 'initial-slider':
        add('confidence', 'confidence_after_instructions', {
          occasion: 'after_instructions'
        });
        break;
      case 'safe-trials':
        trialBlock(
          content.trials.filter((t) => t.safe),
          true
        );
        break;
      case 'all-feedback-trials':
        trialBlock(content.trials, true);
        break;
      case 'remaining-no-feedback-trials':
        trialBlock(
          content.trials.filter((t) => !t.safe),
          false
        );
        break;
      case 'communication':
        add('message-intro', 'message_intro');
        add('message', 'other_player_message');
        add('reply', 'other_player_reply');
        break;
      case 'examples':
        if (session.examplesEnabled) {
          add('briefing', 'examples_briefing');
          content.examples.forEach((trial, i) =>
            add('prediction', trial.id + '_prediction', {
              trial,
              round: i + 1,
              total: content.examples.length,
              example: true,
              feedback: false
            })
          );
          add('confidence', 'confidence_after_examples', {
            occasion: 'after_examples'
          });
        }
        break;
      case 'summary':
        add('summary', 'rules_summary');
        break;
      case 'questionnaire':
        add('questionnaire', 'questionnaire');
        break;
      default:
        throw new Error('Unknown workflow block: ' + block);
    }
  });
  return steps.map((step, index) => ({ ...step, index: index + 1 }));
};
