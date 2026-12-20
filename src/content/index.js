import condition1 from './conditions/condition1';
import condition2 from './conditions/condition2';
import condition3 from './conditions/condition3';
import { makeRulesSummary } from './rulesSummary';
import examples from './examples';
import forcedChoice from './forcedChoice';
import trials from './trials';
import gameJudgments from './gameJudgments';
import { gameJudgmentInstructions } from './gameJudgments';
import { makeConditionPages, makeInstructionParagraphs } from './settings';
export const conditions = { 1: condition1, 2: condition2, 3: condition3 };
export const getContent = (id, study = 'initial') => {
  const condition = conditions[id];
  const game = study !== 'initial';
  const rules = game && condition.gameAdditionalRules !== undefined
    ? condition.gameAdditionalRules : condition.additionalRules;
  const pages = makeConditionPages(rules, game);
  if (game) {
    const taskPage = pages.find(page => page.id === 'task_instructions');
    // Copy, rather than mutate, the shared task-instructions array.
    taskPage.paragraphs = [taskPage.paragraphs[0], gameJudgmentInstructions,
      ...taskPage.paragraphs.slice(1)];
  }
  return {
    condition: { ...condition, pages },
    rulesSummary: makeRulesSummary(id),
    examples, forcedChoice, trials, gameJudgments
  };
};