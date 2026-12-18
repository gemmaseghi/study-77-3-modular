import { makeConditionPages } from '../settings';

export const conditionSpecificRules = '<strong>The colour you can step on (blue or orange) depends on the round number</strong>: ' +
  'you can step <strong>only on blue cells on odd-numbered rounds</strong> ' +
  'and <strong>only on orange cells on even-numbered rounds</strong>.';

// Shared by the two game studies; customize separately here if needed.
export const gameConditionSpecificRules = conditionSpecificRules;

export default {
  id: '3',
  additionalRules: conditionSpecificRules,
  gameAdditionalRules: gameConditionSpecificRules,
  pages: makeConditionPages(conditionSpecificRules)
};
