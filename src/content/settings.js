// Participant-facing text and easily editable presentation settings.
export const collectionEnabled = true;
export const contentRevision = 'parity-three-studies-v2';

// Add your photo to public/images/instructions/, then set image below.
export const recipient = {
  name: 'Alice',
  image: '/images/instructions/alice_picture.png',
  imageAlt: 'Alice, the person you will explain the game to'
};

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
  '<strong>Judge each path independently</strong>. If you are unsure, select <strong>“I don’t know”</strong>.';

export const commonRules = [
  'In each round of the game, you will see <strong>a grid with white and coloured cells</strong>, and the <strong>round number shown above it</strong>. The goal is to <strong>select a path connecting the green cell to the yellow cell</strong>. You must <strong>start by clicking on the green cell</strong>, then on the <strong>other cells in the order you want to visit them</strong>, and <strong>finish by clicking on the yellow cell</strong>.',
  'A <strong>black cross</strong> will appear <strong>on every cell you click on</strong>. The path you take <strong>doesn’t need to be the shortest possible path</strong>, so each grid may have <strong>more than one correct path</strong>.',
  'You <strong>can move in every direction</strong>: <strong>horizontally, vertically and diagonally</strong>.',
  'You <strong>cannot step on white cells</strong>. Between the green cell and the yellow cell, <strong>your path must contain only orange or blue cells</strong>, but you <strong>cannot mix the two colours in the same path</strong>.',
  'You will receive <strong>1 point</strong> for every correct path and <strong>0 points</strong> for every incorrect one.'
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
  `<p>First, you will have to select paths in <strong>three practice examples</strong> and explain your choices to ${recipient.name}. You will not receive correctness feedback on these examples.</p>`,
  '<p>Next, you will have to play <strong>eight rounds of the real game</strong>, starting again at round 1. After each submitted path, you will see whether it earned 1 point or 0 points, then rate your confidence.</p>',
  '<p>Finally, you will answer a questionnaire.</p>'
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
    image: '/images/instructions/example_instructions.png',
    imageAlt: 'Examples of numbered rounds', imageCaption: 'Example of two rounds.' },
  { id: 'task_instructions', ready: true, title: 'What you will do',
    paragraphs: game ? gameTaskInstructions : taskInstructions, image: '', imageAlt: '' }
];
export const breaks = {
  afterExamples: { title: 'Task 1 complete!', paragraphs: ['Congratulations on finishing the first task. When you’re ready, click on "Next" to start the second task.'] },
  afterSummary: { title: 'Task 2 complete!', paragraphs: ['Congratulations on finishing the second task. When you’re ready, click on "Next" to start the third task.'] },
  afterJudgments: { title: 'Task 3 complete!', paragraphs: ['Congratulations on finishing the third task. When you’re ready, click on "Next" to start the questionnaire.'] },
  beforeGame: { title: 'Ready to play?', paragraphs: [
    'You have finished the practice examples. The real game starts at round 1.',
    'You will now receive feedback: 1 point for a correct path and 0 points for an incorrect path.',
    'The boxes beside the grid let you test a path or reread the rules. You have one free use of each kind of help for the whole game; each further use costs 0.5 points. Your total can become negative.',
    'By testing a path, you can see how many points you would earn before submitting it.',
    'Click Next to start the game.'
  ] },
  afterGame: { title: 'Game complete!', paragraphs: ['You have completed all eight rounds. Click Next to start the questionnaire.'] }
};
export const communication = {
  id: 'parity_relevance', title: 'A message from another player',
  paragraphs: ['Have you considered that the colours you can step on might depend on whether the round is odd-numbered or even-numbered?'],
  replyPrompt: 'Please write a reply to the other player.',
  nextLabel: 'Reply and continue'
};
