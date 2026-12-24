// Participant-facing text and easily editable presentation settings.
export const collectionEnabled = true;
export const contentRevision = 'parity-three-studies-v2';

// Add your photo to public/images/instructions/, then set image below.
export const recipient = {
  name: 'Alice',
  image: 'images/instructions/alice_picture.png',
  imageAlt: 'Alice, the person you will explain the game to'
};

export const beforeGameSummaryPrompt =
  'Now that you have done some practice, let’s recap the rules before starting the real game. ' +
  'Summarize the rules of the game in bullet points in the box below.';

export const afterGameSummaryPrompt =
  'Now that you have played the game, how would you explain ' +
  'its rules to Alice so that she can play correctly? ' +
  'Summarize all the rules in bullet points in the box below.';

export const representationConfidenceEnabled = true;
export const confidence = {
  prompt: 'How confident are you in your understanding of the game’s rules?',
  minimumLabel: 'Not confident at all', maximumLabel: 'Very confident', initialValue: 50
};
export const explanationPrompt =
  'Explain to Alice why you selected this path, referring to the game’s rules.';
export const summaryPrompt =
  'Please summarize the rules of the game in bullet points for Alice.';
export const typingPrompt =
  'Please type your answer in the box. You cannot paste text from another source or page.';
export const comparisonPrompt =
  'Below are <strong>two alternative paths for the same round</strong>. ' +
  'For each path, indicate <strong>how many points it would earn in this round</strong>. ' +
  '<strong>Judge each path independently</strong>.';

export const commonRules = [
  'In each round of the game, you will see <strong>a grid with white and coloured cells</strong>, and the <strong>round number shown above it</strong>. The goal is to <strong>select a path connecting the green cell to the yellow cell</strong>. You must <strong>start by clicking on the green cell</strong>, then on the <strong>other cells in the order you want to visit them</strong>, and <strong>finish by clicking on the yellow cell</strong>.',
  'A <strong>black cross</strong> will appear <strong>on every cell you click on</strong>. The path you take <strong>doesn’t need to be the shortest possible path</strong>, so each grid may have <strong>more than one correct path</strong>.',
  'You <strong>can move in every direction</strong>: <strong>horizontally, vertically and diagonally</strong>.',
  'You <strong>cannot step on white cells</strong>. Between the green cell and the yellow cell, <strong>your path must contain only orange or blue cells</strong>, but you <strong>cannot mix the two colours in the same path</strong>.',
  'You will receive <strong>1 point</strong> for every <strong>correct path</strong> and <strong>0 points</strong> for every <strong>incorrect one</strong>.'
];
export const makeInstructionParagraphs = (additionalRules = []) => [
  '<div class="instruction-rules"><p></u></strong></p><ul>' +
    [...commonRules, ...(Array.isArray(additionalRules) ? additionalRules : [additionalRules])]
      .filter(Boolean).map(rule => `<li>${rule}</li>`).join('') + '</ul></div>',
];
export const taskInstructions = [
  `<p>You will complete <strong>three tasks to explain the rules of the game to ${recipient.name}</strong>.</p>`,
  '<ul><li><strong>Task 1:</strong> select paths in three example rounds and explain why you chose them.</li>' +
  '<li><strong>Task 2:</strong> summarize the rules of the game in bullet points.</li>' +
  '<li><strong>Task 3:</strong> judge how many points you would get for pre-selected paths in eight rounds. </li></ul>',
  '<p>You will <strong>not receive feedback</strong> during these tasks. Finally, you will complete a <strong>short questionnaire</strong>.</p>'
];
// These instructions are shared by feedback and communication, and differ from initial.
export const gameTaskInstructions = [
  `<p>You will complete <strong>three tasks</strong>:</p>`,

  `<ul>
    <li>
      <strong>Task 1:</strong> select paths in three example rounds
      and explain to Alice why you chose them.
      You will not receive points for these examples.
    </li>

    <li>
      <strong>Task 2:</strong> judge how many points you would get
      for pre-selected paths in three rounds, then summarize the rules of the game in bullet points.
    </li>

    <li>
      <strong>Task 3:</strong> play eight rounds of the real game,
      in which you will get 0 points for every incorrect path
      and 1 point for every correct one.
    </li>

  </ul>`,

  `<p>
    Finally, you will complete a <strong>short questionnaire</strong>.
  </p>`
];
export const makeWelcomePage = (game = false) => ({
  id: 'welcome', ready: true, title: 'Welcome',
  paragraphs: [
    '<p>Thank you for deciding to take part in this study!</p>',
    `<p>You will first have to <strong>read and learn the rules of a game</strong>. Then, you will have to <strong>explain them to <strong>${recipient.name}</strong>, who wants to learn how to play the game<strong>.</p>`,
    game ? '<p>After that, <strong>you will play the game yourself</strong>. Click on "Next" to read the rules.</p>' :
      '<p>Click on "Next" to read the rules.</p>'
  ],
  image: recipient.image, imageAlt: recipient.imageAlt,
  imageCaption: recipient.image ? recipient.name : '', imageWidth: 240
});
export const makeConditionPages = (additionalRules, game = false) => [
  makeWelcomePage(game),
  { id: 'instructions_rules', ready: true, title: 'Rules of the game',
    paragraphs: makeInstructionParagraphs(additionalRules),
    image: 'images/instructions/example_instructions.png',
    imageAlt: 'Examples of numbered rounds', imageCaption: 'Example of two rounds.' },
  { id: 'task_instructions', ready: true, title: 'What you will do',
    paragraphs: game ? gameTaskInstructions : taskInstructions, image: '', imageAlt: '' }
];
export const breaks = {
  afterExamples: { title: 'Task 1 complete!', paragraphs: ['Congratulations on finishing the first task. When you’re ready, click on "Next" to start the second task.'] },
  afterSummary: { title: 'Task 2 complete!', paragraphs: ['Congratulations on finishing the second task. When you’re ready, click on "Next" to start the third task.'] },
  afterJudgments: { title: 'Task 3 complete!', paragraphs: ['Congratulations on finishing the third task. When you’re ready, click on "Next" to start the questionnaire.'] },
  beforeGame: {
    title: 'Ready to play?',
    paragraphs: [
      'Congratulations on completing the second task!',

      'You will now <strong>play 8 rounds of the real game</strong> and <strong>receive points</strong>. You will have <strong>two kinds of help available</strong>:',

      `<ul>
        <li>
          If you click on the <strong>box on the left of the grid</strong>,
          you can <strong>test a path</strong>.
          This lets you see <strong>how many points a path would earn
          before submitting it</strong>.
        </li>

        <li>
          If you click on the <strong>box on the right of the grid</strong>,
          you can <strong>read a summary of the rules</strong>.
        </li>
      </ul>`,

      'You can use <strong>one path test or one rules reread per round</strong>. If you cancel the path test before receiving feedback, it will not be counted.',

      'Click on "Next" to start the game.'
    ]
  },
  afterGame: { title: 'Game completed!', paragraphs: ['Congratulations for completing all eight rounds! Click on "Next" to start the questionnaire.'] }
};
export const communication = {
  id: 'parity_relevance', title: 'A message from another player',
  paragraphs: ['Have you considered that you might only be allowed to step on orange cells on odd-numbered rounds and only on blue cells on even-numbered rounds?'],
  replyPrompt:
  'Choose one of these replies to respond to the other player’s message:',

  replyOptions: [
    {
      value: 'reply_1',
      label:
        'The instructions said the opposite: that blue was allowed on odd-numbered rounds and orange on even-numbered rounds.'
    },
    {
      value: 'reply_2',
      label:
        'I was trying to figure out how the round number affects which colour is allowed. I’ll try the rule you suggested.'
    },
    {
      value: 'reply_3',
      label:
        'I hadn’t considered that the round number could determine which colour is allowed. I’ll consider that over the next rounds.'
    },
    {
      value: 'reply_4',
      label:
        'Yes, I already knew that, but thanks for sharing.'
    },
    {
      value: 'reply_5',
      label:
        'Thanks for sharing, but what makes you think that that is the rule? How did you work that out?'
    }
  ],
  nextLabel: 'Reply and continue'
};
