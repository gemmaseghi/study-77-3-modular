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

    <p><strong>You don't know whether the true rule is Option 1 or Option 2</strong>. <strong>Only one of them</strong> will <strong>allow you to gain points</strong>, while <strong>if you follow the other one you will get 0 points</strong>. <strong>You will need to discover which one is the true rule</strong> as you play the game!</p>`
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