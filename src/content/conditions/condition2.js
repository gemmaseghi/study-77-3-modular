import {
  welcomePage,
  makeInstructionParagraphs,
  taskInstructions
} from '../settings';

export default {
  id: '2',

  pages: [
    welcomePage,
    {
      id: 'instructions_1',
      ready: true,
      title: 'Instructions',
      paragraphs: makeInstructionParagraphs(),
      image: 'images/instructions/example_instructions.png',
      imageAlt: 'Example of two rounds',
      imageCaption:
        'Example of two rounds, each containing a grid.'
    },

    {
      id: 'instructions_2',
      ready: true,
      title: 'Instructions: your tasks',
      paragraphs: [...taskInstructions],
      image: '',
      imageAlt: 'Task instructions'
    }
  ]
};