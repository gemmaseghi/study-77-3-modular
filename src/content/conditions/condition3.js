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
        'Between the green start cell and the yellow finish cell, you <strong>can step only on blue cells on odd-numbered trials</strong> and <strong>only on orange cells on even-numbered trials</strong>.'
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