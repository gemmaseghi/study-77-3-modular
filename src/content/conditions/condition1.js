import { makeConditionPages } from '../settings';

export const conditionSpecificRules = [
  `<strong>There is a hidden rule</strong>: 
  <strong>the colour you can step on (blue or orange) depends on the round number</strong>, but <strong>we will omit how</strong>. 
  Whoever plays the game <strong>will have to discover the hidden rule in order to gain points</strong>.`,
];

// Shared by the feedback and communication studies; edit independently of the
// representation instructions. Participants can learn the rule from feedback.
export const gameConditionSpecificRules = [
  conditionSpecificRules[0],
];

export default {
  id: '1',
  additionalRules: conditionSpecificRules,
  gameAdditionalRules: gameConditionSpecificRules,
  pages: makeConditionPages(conditionSpecificRules)
};