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
      title: 'Instructions: the Game',
      paragraphs: makeInstructionParagraphs(),
      image: '',
      imageAlt: 'Game instructions'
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