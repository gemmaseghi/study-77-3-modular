import { makeConditionPages } from '../settings';

export const conditionSpecificRules = [];

// Shared by the two game studies; customize separately here if needed.
export const gameConditionSpecificRules = conditionSpecificRules;

export default {
  id: '2',
  additionalRules: conditionSpecificRules,
  gameAdditionalRules: gameConditionSpecificRules,
  pages: makeConditionPages(conditionSpecificRules)
};
