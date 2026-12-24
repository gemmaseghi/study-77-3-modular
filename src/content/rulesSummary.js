export const makeRulesSummary = (conditionId) => {
  const commonRules = [
    'Your path must <strong>connect the green cell to the yellow cell</strong>, <strong>including both</strong>.',

    'You can move in all directions: <strong>horizontally, vertically and diagonally</strong>.',

    'You <strong>cannot step on white cells</strong>.',

    'Your path <strong>does not need to be the shortest possible path</strong>.'
  ];

  const conditionRules = {
    '1': [
    `There is <strong>another rule</strong> that
    <strong>specifies which color you can step on (blue or orange),
    based on the round number</strong>.
    The rule is one of these two:

    <ul style="text-align: justify; margin: 16px 0; padding-left: 32px;">
        <li style="margin-bottom: 12px;">
        <strong>Option 1:</strong>
        <strong>only blue</strong> on
        <strong>odd-numbered rounds</strong> and
        <strong>only orange</strong> on
        <strong>even-numbered rounds</strong>.
        </li>

        <li>
        <strong>Option 2:</strong>
        <strong>only orange</strong> on
        <strong>odd-numbered rounds</strong> and
        <strong>only blue</strong> on
        <strong>even-numbered rounds</strong>.
        </li>
    </ul>

    <strong>You don’t know whether the underlying rule is
    Option 1 or Option 2.</strong>`
    ],

    '2': [
      'Apart from the green and yellow cells, your path must contain <strong>only blue cells or only orange cells</strong>. Both colors are allowed, but you <strong>cannot mix them in the same path</strong>.'
    ],

    '3': [
      'Apart from the green and yellow cells, you can step <strong>only on blue cells on odd-numbered rounds</strong> and <strong>only on orange cells on even-numbered rounds</strong>.'
    ]
  };

  const scoringRule =
    'You will receive <strong>1 point</strong> for <strong>every correct path</strong> and <strong>0 points</strong> for <strong>every incorrect path</strong>.';

  const items = [
    ...commonRules,
    ...conditionRules[String(conditionId)],
    scoringRule
  ];

  return [
    `<ul>
      ${items.map(item => `<li>${item}</li>`).join('')}
    </ul>`
  ];
};