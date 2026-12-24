import { makeConditionPages } from '../settings';

export const conditionSpecificRules = [
  `<p>There is <strong>another rule</strong> that <strong>specifies which color you can step on (blue or orange), based on the round number</strong>. The rule is one of these two:</p>

  <ul>
    <li>
      <strong>Option 1:</strong> only <strong>blue</strong> on
      <strong>odd-numbered rounds</strong> and only
      <strong>orange</strong> on <strong>even-numbered rounds</strong>.
    </li>
    <li>
      <strong>Option 2:</strong> only <strong>orange</strong> on
      <strong>odd-numbered rounds</strong> and only
      <strong>blue</strong> on <strong>even-numbered rounds</strong>.
    </li>
  </ul>

    <p><strong>You don't know whether the underlying rule is Option 1 or Option 2</strong>. You will need to discover it as you play the game, because <strong>if you use the wrong rule, you will not gain points!</strong></p>`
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