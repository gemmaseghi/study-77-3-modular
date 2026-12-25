import { shuffle } from '../utils/randomize';
import { gameJudgmentsIntroduction } from '../content/gameJudgments';
import { movementOptions, retrospectiveOptions, judgmentOptions } from '../content/questionnaire';
import { breaks, representationConfidenceEnabled, communication } from '../content/settings';
import { beforeGameSummaryPrompt } from '../content/settings';

export const makePlan = (session, content) => {
  const steps = content.condition.pages.map(page => ({ kind: 'instruction', id: page.id, page }));
  const initial = session.study === 'initial';
  if (!initial || representationConfidenceEnabled) {
    steps.push({
      kind: 'confidence',
      id: 'confidence_initial',
      occasion: 'after_instructions'
    });
  }
  content.examples.forEach((trial, i) => steps.push({
    kind: 'path', id: trial.id, trial, round: i + 1, total: content.examples.length
  }));
  const addBreak = (id, page) => steps.push({ kind: 'break', id, page });
  if (initial) {
    addBreak('break_task_1', breaks.afterExamples);
    steps.push({ kind: 'summary', id: 'rules_summary' });
    addBreak('break_task_2', breaks.afterSummary);
    content.forcedChoice.forEach((grid, i) => steps.push({
      kind: 'judgments', id: grid.id, grid, round: i + 1,
      paths: shuffle(grid.paths).map(path => ({ ...path, options: shuffle(judgmentOptions) }))
    }));
    addBreak('break_task_3', breaks.afterJudgments);
    if (representationConfidenceEnabled) {
      steps.push({ kind: 'confidence', id: 'confidence_final', occasion: 'before_questionnaire' });
    }
  } else {
    addBreak('break_before_game_judgments', gameJudgmentsIntroduction);
    content.gameJudgments.forEach((grid, i) => steps.push({
      kind: 'judgments', id: grid.id, grid, round: i + 1,
      paths: shuffle(grid.paths).map(path => ({ ...path, options: shuffle(judgmentOptions) }))
    }));
    steps.push({
      kind: 'summary',
      id: 'rules_summary_before_game',
      occasion: 'before_game',
      prompt: beforeGameSummaryPrompt
    });

    // Confidence after summarizing the rules.
    steps.push({
      kind: 'confidence',
      id: 'confidence_before_game',
      occasion: 'after_rules_summary'
    });

    addBreak('break_before_game', breaks.beforeGame);
    content.trials.forEach((trial, i) => {
      steps.push({ kind: 'game', id: trial.id, trial, round: i + 1,
        total: content.trials.length, rulesSummary: content.rulesSummary });
      steps.push({ kind: 'confidence', id: 'confidence_round_' + (i + 1),
        occasion: 'after_round', round: i + 1 });
      if (i === 1 && session.study === 'full-communication') {
        steps.push({
          kind: 'communication',
          id: 'communication_after_round_2',
          round: 2,

          message: {
            ...communication,

            replyOptions: shuffle(
              communication.replyOptions.map(option => ({ ...option }))
            )
          }
        });
      }
    });
    addBreak('break_after_game', breaks.afterGame);
  }
  steps.push({ kind: 'questionnaire', id: 'questionnaire', variant: initial ? 'representation' : 'game',
    movementOptions: shuffle(movementOptions), retrospectiveOptions: shuffle(retrospectiveOptions) });
  // Existing logs use ONE-based step indices; Magpie screen indices are zero-based.
  return steps.map((step, index) => ({ ...step, index: index + 1 }));
};
