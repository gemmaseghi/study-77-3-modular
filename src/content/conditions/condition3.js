import { makeConditionPages } from '../settings';

export const conditionSpecificRules = 'The <strong>colour you can step on (blue or orange)</strong> depends on <strong>whether the round number is odd or even</strong>: ' +
  'you can step <strong>only on blue</strong> cells on <strong>odd rounds</strong> ' +
  'and <strong>only on orange</strong> cells on <strong>even rounds</strong>.';

// Shared by the two game studies; customize separately here if needed.
export const gameConditionSpecificRules = conditionSpecificRules;

export default {
  id: '3',
  additionalRules: conditionSpecificRules,
  gameAdditionalRules: gameConditionSpecificRules,
  pages: makeConditionPages(conditionSpecificRules)
};
