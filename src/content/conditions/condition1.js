import {
  welcomePage,
  makeInstructionParagraphs,
  taskInstructions
} from '../settings';

const conditionSpecificRules = [
  `Apart from the green and yellow cells,
  <strong>which coloured cells you can step on in a correct path
  depends on the round number</strong>.
  The game has a <strong>fixed, hidden rule</strong>:
  either <strong>only blue is allowed on odd rounds and only
  orange on even rounds</strong>, or <strong>only orange is
  allowed on odd rounds and only blue on even rounds</strong>.`,

  `<strong>One of these two rules has already been set for this
  game, but we have deliberately not told you which.</strong>
  You will therefore complete the following tasks without knowing
  which colour is allowed in each round.
  <strong>A path using the wrong colour for that round is
  incorrect</strong>, even if it follows all the other rules.`
];

export default {
  id: '1',

  pages: [
    welcomePage,

    {
      id: 'instructions_1',
      ready: true,
      title: 'Instructions: the Game',

      paragraphs: makeInstructionParagraphs('', 'intro'),

      image: '',
      imageAlt: ''
    },

    {
      id: 'instructions_2',
      ready: true,
      title: 'Instructions: the Rules',

      paragraphs: makeInstructionParagraphs(
        conditionSpecificRules,
        'rules'
      ),

      image: 'images/instructions/example_instructions.png',
      imageAlt:
        'Two examples of numbered rounds, each containing a grid',
      imageCaption:
        'Example of two rounds, each containing a grid.'
    },

    {
      id: 'task_instructions',
      ready: true,
      title: 'Instructions: your tasks',

      paragraphs: [...taskInstructions],

      image: '',
      imageAlt: ''
    }
  ]
};