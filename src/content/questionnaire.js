const choices = (pairs) =>
  pairs.map(([value, label]) => ({ value, label }));

export const judgmentOptions = choices([
  ['correct', 'It would be correct'],
  ['incorrect', 'It would be incorrect'],
  ['dont_know', 'I don’t know']
]);

export const colourOptions = choices([
  ['green', 'green'],
  ['yellow', 'yellow'],
  ['orange', 'orange'],
  ['blue', 'blue'],
  ['white', 'white'],
  ['dont_know', 'I don’t know']
]);

export const endpointPrompt =
  'A correct path needs to connect the [first colour] cell to the [second colour] cell, including both cells.';

export const basicItems = [
  {
    id: 'from_colour',
    prompt: 'First colour',
    options: colourOptions
  },

  {
    id: 'to_colour',
    prompt: 'Second colour',
    options: colourOptions
  },

  {
    id: 'allowed_cells',
    prompt: 'Which cells can you step on in a correct path?',

    options: choices([
      ['coloured_only', 'Only coloured cells'],
      ['white_and_coloured', 'Both white and coloured cells'],
      ['white_only', 'Only white cells'],
      ['dont_know', 'I don’t know']
    ])
  }
];

export const movementPrompt =
  'According to your current understanding of the rules, which movements are allowed in a correct path?';

export const movementOptions = choices([
  ['diagonal', 'Only diagonal movements.'],
  ['orthogonal', 'Only horizontal and vertical movements.'],
  ['all', 'Horizontal, vertical, and diagonal movements.'],
  ['dont_know', 'I don’t know.']
]);

export const retrospectivePrompt =
  'Before the previous question asked you which movements were allowed, which statement best describes your thinking?';

export const retrospectiveOptions = choices([
  [
    'considered_orthogonal',
    'I had thought about movements and believed that only horizontal and vertical ones were allowed.'
  ],
  [
    'considered_diagonal',
    'I had thought about movements and believed that only diagonal ones were allowed.'
  ],
  [
    'considered_all',
    'I had thought about movements and believed that all movements were allowed.'
  ],
  [
    'considered_unsure',
    'I had thought about movements but was unsure which ones were allowed.'
  ],
  [
    'not_considered',
    'I had not thought about whether some movements were not allowed.'
  ]
]);