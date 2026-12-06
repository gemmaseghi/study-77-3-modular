// These are answer choices, not scoring rules or correct-answer keys.
export const colours = ['red', 'green', 'orange', 'blue', 'purple', 'white'];
export const scoringColours = ['orange', 'blue', 'purple'];
export const colourOptions = [
  ...colours.map((value) => ({ value, label: value })),
  { value: 'dont_know', label: 'I don’t know' }
];
export const inclusionOptions = [
  {
    value: 'consider',
    label: 'Should be considered when calculating the score'
  },
  {
    value: 'ignore',
    label: 'Should not be considered when calculating the score'
  },
  { value: 'dont_know', label: 'I don’t know' }
];
export const valueOptions = [
  ...Array.from({ length: 11 }, (_, i) => i - 5).map((n) => ({
    value: String(n),
    label: n > 0 ? '+' + n : String(n)
  })),
  { value: 'dont_know', label: 'I don’t know' }
];
export const combinationPrompt =
  'How do you calculate the score when a path contains more than one colour?';
export const combinationOptions = [
  { value: 'add', label: 'Add the point values' },
  { value: 'multiply', label: 'Multiply the point values' },
  { value: 'dont_know', label: 'I don’t know' }
];
export const unexpectedPrompt =
  'Did you notice anything unexpected during the task?';
export const whyPrompt = 'Please explain why.';
export const messageCorrectPrompt =
  'Do you think the instructions written by the other player were correct?';
export const metaPrompts = {
  representation:
    'Before the previous question asked you how to combine the values of different colours on the same path, you:',
  feedback:
    'Think back to before you first had to calculate the score of a path with more than one colour in it. At that time, you:',
  communication:
    'Think back to before you read the summary of the instructions written by the other player. At that time, you:'
};
export const metaOptions = [
  {
    value: 'considered_uncertain',
    label:
      'Had considered that there could be different possible rules for combining the values, but didn’t know which rule applied.'
  },
  {
    value: 'considered_addition',
    label:
      'Had considered that there could be different possible rules for combining the values, but thought that the correct rule was to sum them.'
  },
  {
    value: 'not_considered',
    label:
      'Hadn’t really thought about the rule for combining the values of different colours, or whether there could be different possible rules for doing so.'
  },
  { value: 'cannot_remember', label: 'Cannot remember.' }
];
export const yesNoOptions = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' }
];
