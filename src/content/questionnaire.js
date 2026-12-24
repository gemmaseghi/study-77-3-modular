const choices = (pairs) =>
  pairs.map(([value, label]) => ({ value, label }));

export const judgmentOptions = choices([
  ['correct', '1 point'],
  ['incorrect', '0 points'],
  ['dont_know', 'either 1 or 0 points']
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


export const movementPrompt =
  'Which movements are allowed in a correct path?';

export const movementOptions = choices([
  ['diagonal', 'Only diagonal movements.'],
  ['orthogonal', 'Only horizontal and vertical movements.'],
  ['all', 'Horizontal, vertical, and diagonal movements.'],
  ['dont_know', 'I don’t know.']
]);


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
  },

  {
    id: 'movement',
    prompt: movementPrompt,
    options: movementOptions
  }
];


export const oddTrialPrompt =
  'On odd-numbered rounds, which cells can you step on in a correct path, apart from the green and yellow cells?';

export const evenTrialPrompt =
  'On even-numbered rounds, which cells can you step on in a correct path, apart from the green and yellow cells?';

// Create separate option arrays for the two questions.
const makeTrialColourOptions = () =>
  choices([
    ['orange_only', 'Only orange cells.'],
    ['blue_only', 'Only blue cells.'],
    [
      'orange_and_blue_exclusive',
      'Either orange or blue cells, but not both in the same path.'
    ],
    [
      'orange_and_blue_inclusive',
      'Orange and blue cells, including both in the same path.'
    ],
    ['dont_know', 'I don’t know.']
  ]);

export const parityItems = [
  {
    id: 'odd_trial_cells',
    prompt: oddTrialPrompt,
    options: makeTrialColourOptions()
  },

  {
    id: 'even_trial_cells',
    prompt: evenTrialPrompt,
    options: makeTrialColourOptions()
  }
];

export const retrospectivePrompt =
  'Before the previous question, which statement best describes your thinking?';

export const retrospectiveOptions = choices([
  [
    'considered_orange_odd_blue_even',
    'I thought that only orange was allowed on odd rounds and only blue on even rounds.'
  ],

  [
    'considered_blue_odd_orange_even',
    'I thought that only blue was allowed on odd rounds and only orange on even rounds.'
  ],

  [
    'considered_same_colours',
    'I thought that orange and blue were both allowed on every round, provided that I didn’t mix them.'
  ],

  [
    'considered_unsure',
    'I was unsure about which colours were allowed on which rounds.'
  ],

  [
    'not_considered',
    'I didn’t think that allowed colours could depend on the round number.'
  ]
]);

// Asked BEFORE the parity questions in the two game studies.
export const experienceQuestions = {
  noticed: 'Did you notice anything unexpected or peculiar while playing the game?',
  noticed_details: 'What did you notice?',
  suspected: 'While playing, did you suspect that a rule was stated incorrectly in the instructions or even missing altogether?',
  suspected_rule: 'What was the correct or missing rule?'
};
export const yesNoOptions = choices([['yes', 'Yes'], ['no', 'No']]);
