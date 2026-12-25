import { makeConditionPages } from '../settings';

export const conditionSpecificRules = [
  `<p>There is <strong>another rule</strong> that specifies <strong>which color you can step on (blue or orange)</strong>, based on <strong>whether the round number is odd or even</strong>. The rule is one of these two:</p>

  <ul>
    <li>
      <strong>Option 1: </strong> only <strong>blue</strong> on
      <strong>odd rounds</strong> and only
      <strong>orange</strong> on <strong>even rounds</strong>.
    </li>
    <li>
      <strong>Option 2 (the opposite): </strong> only <strong>orange</strong> on
      <strong>odd rounds</strong> and only
      <strong>blue</strong> on <strong>even rounds</strong>.
    </li>
  </ul>

    <p><strong>One of the two options is the correct rule in the whole game</strong>, but <strong>you don't know which one</strong>. <strong>You will need to discover which option is the true rule</strong> as you play the game!</p>`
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