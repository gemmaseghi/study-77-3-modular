import { makeConditionPages } from '../settings';

export const conditionSpecificRules = 'Between the green start cell and the yellow finish cell, ' +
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
