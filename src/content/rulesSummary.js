export const makeRulesSummary = (conditionId) => {
  const commonRules = [
    'Your path must <strong>connect the green cell to the yellow cell</strong>, <strong>including both</strong>.',

    'You can move in all directions: <strong>horizontally, vertically and diagonally</strong>.',

    'You <strong>cannot step on white cells</strong>.',

    'Your path <strong>does not need to be the shortest possible path</strong>.'
  ];

  const conditionRules = {
    '1': [
      '<strong>There is a hidden rule</strong>: <strong>the colour you can step on (blue or orange) depends on the round number</strong>, but <strong>we will omit how</strong>.' ,
    ],

    '2': [
      'Apart from green and yellow, your path must contain <strong>only blue cells or only orange cells</strong>. Either colour is allowed in every round, but you <strong>cannot mix them in the same path</strong>.'
    ],

    '3': [
      'Between green and yellow, you can step <strong>only on blue cells on odd-numbered rounds</strong> and <strong>only on orange cells on even-numbered rounds</strong>.'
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