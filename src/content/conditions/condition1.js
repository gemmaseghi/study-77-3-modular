import {
  welcomePage,
  makeInstructionParagraphs,
  taskInstructions
} from '../settings';

const conditionSpecificRules = [
  `Between the green start cell and the yellow finish cell, you <strong>can step
  only on cells of one colour (blue or orange)
  on odd-numbered rounds</strong>, and
  <strong>only on cells of the other colour
  on even-numbered rounds</strong>.`,

  `The <strong>game has a fixed, hidden rule that
  determines which colour is allowed</strong> on odd-numbered rounds
  and which is allowed on even-numbered rounds.
  <strong>Using the wrong colour for a round makes your
  path incorrect</strong>, even if it follows all the
  other rules.`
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