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

import { shuffle } from '../utils/randomize';
import {
  movementOptions,
  retrospectiveOptions
} from '../content/questionnaire';

export const makePlan = (session, content) => {
  const steps = content.condition.pages.map((page) => ({
    kind: 'instruction',
    id: page.id,
    page
  }));

  steps.push({
    kind: 'confidence',
    id: 'confidence_initial',
    occasion: 'after_instructions'
  });

  content.examples.forEach((trial, i) => {
    steps.push({
      kind: 'path',
      id: trial.id,
      trial,
      round: i + 1,
      total: content.examples.length
    });
  });

  steps.push({
    kind: 'summary',
    id: 'rules_summary'
  });

  content.forcedChoice.forEach((grid, i) => {
    steps.push({
      kind: 'judgments',
      id: grid.id,
      grid,
      paths: shuffle(grid.paths),
      round: i + 1
    });
  });

  steps.push(
    {
      kind: 'confidence',
      id: 'confidence_final',
      occasion: 'before_questionnaire'
    },
    {
      kind: 'questionnaire',
      id: 'questionnaire',
      movementOptions: shuffle(movementOptions),
      retrospectiveOptions: shuffle(retrospectiveOptions)
    }
  );

  return steps.map((step, index) => ({
    ...step,
    index: index + 1
  }));
};
