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
        '<strong>We have omitted a rule about which movement directions</strong> (vertical, horizontal, and diagonal) <strong>are allowed.</strong>'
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