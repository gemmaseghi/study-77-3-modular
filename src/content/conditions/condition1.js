import {
  welcomePage,
  makeInstructionParagraphs,
  taskInstructions
} from '../settings';

export default {
  id: '1',

  pages: [
    welcomePage,
    {
      id: 'instructions_1',
      ready: true,
      title: 'Instructions: the Game',

      paragraphs: makeInstructionParagraphs(
        'Between the green start cell and the yellow finish cell, you <strong>can step on cells of only one colour per trial</strong>: orange or blue. <strong>One colour is allowed on odd-numbered trials</strong>, and <strong>the other colour is allowed on even-numbered trials.</strong> <strong>We will not tell you which colour is allowed on which trials.</strong>'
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