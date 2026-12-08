// Set true only after checking your materials, scores and server configuration.
export const collectionEnabled = true;
export const contentRevision = 'starter-2026-12-05';
export const confidence = {
  prompt: "How confident are you in your understanding of the game's rules?",
  minimumLabel: 'Not confident at all',
  maximumLabel: 'Very confident',
  initialValue: 50
};
export const examplesBriefing = {
  title: 'Explain the examples',
  paragraphs: [
    'Another player will use these examples to learn the game. You will not receive score feedback for these examples.'
  ]
};
export const predictionPrompt = 'How many points does the marked path earn?';
export const explanationPrompt =
  'Please explain to the other player which rules you followed in order to give your answer.';
export const summaryPrompt =
  'Please summarize ALL THE RULES of the game in bullet points for the other player.';
export const communication = {
  ready: false,
  introduction:
    'At the end of the task, you will summarize the rules of the game for another player. You now have the opportunity to read the summary written by another player who has already finished the game.',
  openLabel: 'Read the other player’s summary',
  title: 'The other player’s summary',
  paragraphs: ['[Replace this paragraph with the other player’s summary.]'],
  replyPrompt:
    'Write a reply to the other player. You can comment on their summary, tell them what you think, or ask them a question.'
};
