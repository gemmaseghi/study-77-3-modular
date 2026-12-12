import {
  welcomePage,
  makeInstructionParagraphs,
  taskInstructions
} from '../settings';
export default {
  id: '3',

  pages: [
    welcomePage,
    {
      id: 'instructions_1',
      ready: true,
      title: 'Instructions: the Game',

      paragraphs: makeInstructionParagraphs(
        'You <strong>cannot move diagonally</strong>. You <strong>can only move horizontally and vertically</strong>.'
      ),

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