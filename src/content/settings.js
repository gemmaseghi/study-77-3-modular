// Participant-facing text and easily editable presentation settings.
export const collectionEnabled = true;
export const contentRevision = 'parity-three-studies-v2';

// Add your photo to public/images/instructions/, then set image below.
export const recipient = {
  name: 'Marie',
  image: '', // e.g. 'images/instructions/marie.jpg'
  imageAlt: 'Marie, the person you will explain the game to'
};

export const representationConfidenceEnabled = true;
export const confidence = {
  prompt: 'How confident are you in your understanding of the game’s rules?',
  minimumLabel: 'Not confident at all', maximumLabel: 'Very confident', initialValue: 50
};
export const explanationPrompt =
  'Explain to the other player why you selected this path, referring to the game’s rules.';
export const summaryPrompt =
  'Please summarize the rules of the game in bullet points for the other player.';
export const typingPrompt =
  'Please type your answer in the box. You cannot paste text from another source or page.';
export const comparisonPrompt =
  'Below are <strong>two alternative paths for the same round</strong>. ' +
  'For each path, indicate <strong>how many points you think you would receive if you submitted it in this round</strong>. ' +
  'Judge each path independently: neither, one, or both may earn 1 point. ' +
  'If you cannot determine the points, select <strong>“I don’t know”</strong>.';

export const commonRules = [
  'Your path must <strong>start on the green cell and end on the yellow cell</strong>. You must mark both endpoints with a cross. It does not need to be the shortest possible path.',
  'Click the cells in the order you want to visit them. A <strong>black cross</strong> appears on each selected cell. Each grid may have more than one correct path.',
  'Your path must be continuous. You can move to a neighbouring cell <strong>horizontally, vertically or diagonally</strong>.',
  'You <strong>cannot step on white cells</strong>. You <strong>can only step on coloured cells</strong>.'
];
export const makeInstructionParagraphs = (additionalRules = []) => [
  '<p>Each round contains one grid, with the <strong>round number shown above it</strong>.</p>',
  '<div class="instruction-rules"><p><strong><u>Rules:</u></strong></p><ul>' +
    [...commonRules, ...(Array.isArray(additionalRules) ? additionalRules : [additionalRules])]
      .filter(Boolean).map(rule => `<li>${rule}</li>`).join('') + '</ul></div>',
  '<p>A correct path earns <strong>1 point</strong>. An incorrect path earns <strong>0 points</strong>.</p>'
];
export const taskInstructions = [
  `<p>You will complete <strong>three tasks to explain the game to ${recipient.name}</strong>.</p>`,
  '<ul><li><strong>Task 1:</strong> select paths in three example rounds and explain why you chose them.</li>' +
  '<li><strong>Task 2:</strong> summarize the rules in bullet points.</li>' +
  '<li><strong>Task 3:</strong> judge two pre-selected paths in each of eight rounds. For each path, select 0 points, 1 point, or “I don’t know”.</li></ul>',
  '<p>You will <strong>not receive correctness feedback</strong> during these tasks. The examples and judgments each start at round 1. Finally, you will answer a questionnaire.</p>'
];
// These instructions are shared by feedback and communication, and differ from initial.
export const gameTaskInstructions = [
  `<p>First, select paths in <strong>three practice examples</strong> and explain your choices to ${recipient.name}. You will not receive correctness feedback on these examples.</p>`,
  '<p>Next, play <strong>eight scored rounds</strong>, starting again at round 1. After each submitted path, you will see whether it earned 1 point or 0 points, then rate your confidence.</p>',
  '<p>You can test paths or reread the rules during the game. You have <strong>one free use of each kind of help for the whole game</strong>. Each further use costs <strong>0.5 points</strong>. Your total can become negative.</p>',
  '<p>A path test shows the points that path would earn, but does not award those points or finish the round. Finally, you will answer a questionnaire.</p>'
];
export const makeWelcomePage = (game = false) => ({
  id: 'welcome', ready: true, title: 'Welcome',
  paragraphs: [
    '<p>Thank you for taking part!</p>',
    `<p>Read the game’s rules carefully. You will explain them to <strong>${recipient.name}</strong>, who wants to learn the game.</p>`,
    game ? '<p>You will then play the game yourself. Click Next to read the rules.</p>' :
      '<p>You will complete three tasks about the game. Click Next to read the rules.</p>'
  ],
  image: recipient.image, imageAlt: recipient.imageAlt,
  imageCaption: recipient.image ? recipient.name : '', imageWidth: 240
});
export const makeConditionPages = (additionalRules, game = false) => [
  makeWelcomePage(game),
  { id: 'instructions_rules', ready: true, title: 'Rules of the game',
    paragraphs: makeInstructionParagraphs(additionalRules),
    image: 'images/instructions/example_instructions.png',
    imageAlt: 'Examples of numbered rounds', imageCaption: 'Each numbered round contains one grid.' },
  { id: 'task_instructions', ready: true, title: 'What you will do',
    paragraphs: game ? gameTaskInstructions : taskInstructions, image: '', imageAlt: '' }
];
export const breaks = {
  afterExamples: { title: 'Task 1 complete!', paragraphs: ['Congratulations on finishing the first task. Click Next to start task 2: summarizing the rules.'] },
  afterSummary: { title: 'Task 2 complete!', paragraphs: ['Congratulations on finishing the second task. Click Next to start task 3: judging possible paths.'] },
  afterJudgments: { title: 'Task 3 complete!', paragraphs: ['Congratulations on finishing the third task. Click Next to start the questionnaire.'] },
  beforeGame: { title: 'Ready to play?', paragraphs: [
    'You have finished the practice examples. The real game starts at round 1.',
    'You will now receive feedback: 1 point for a correct path and 0 points for an incorrect path.',
    'The boxes beside the grid let you test a path or reread the rules. You have one free use of each kind of help for the whole game; each further use costs 0.5 points.',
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
