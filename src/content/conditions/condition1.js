import { makeConditionPages } from '../settings';

export const conditionSpecificRules = [
  `Apart from the green and yellow cells,
  <strong>which coloured cells you can step on in a correct path
  depends on the round number</strong>.
  The game has a <strong>fixed, hidden rule</strong>:
  either <strong>only blue is allowed on odd rounds and only
  orange on even rounds</strong>, or <strong>only orange is
  allowed on odd rounds and only blue on even rounds</strong>.`,

  `<strong>One of these two rules has already been set for this
  game, but we have deliberately not told you which.</strong>
  You will therefore complete the following tasks without knowing
  which colour is allowed in each round.
  <strong>A path using the wrong colour for that round is
  incorrect</strong>, even if it follows all the other rules.`
];

// Shared by the feedback and communication studies; edit independently of the
// representation instructions. Participants can learn the rule from feedback.
export const gameConditionSpecificRules = [
  conditionSpecificRules[0],
  `<strong>One of these two rules has already been set for this game,
  but we have deliberately not told you which.</strong>
  You will begin without knowing which colour is allowed in each round.
  <strong>A path using the wrong colour for that round is incorrect</strong>,
  even if it follows all the other rules.`
];

export default {
  id: '1',
  additionalRules: conditionSpecificRules,
  gameAdditionalRules: gameConditionSpecificRules,
  pages: makeConditionPages(conditionSpecificRules)
};