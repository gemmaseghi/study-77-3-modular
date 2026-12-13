import {
  welcomePage,
  makeInstructionParagraphs,
  taskInstructions
} from '../settings';

const conditionSpecificRules =
  'Between the green start cell and the yellow finish cell, ' +
  'you can step <strong>only on blue cells on odd-numbered rounds</strong> ' +
  'and <strong>only on orange cells on even-numbered rounds</strong>.';

export default {
  id: '3',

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