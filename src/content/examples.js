// Each matrix lists rows from top to bottom,
// and cells within each row from left to right.
//
// Match the matrix to your final blank PNG.
// Set ready: true when the image and matrix are complete.

export default [
  {
    id: 'example_1',
    ready: true,
    image: 'images/examples/example_1.png',

    maze: [
      ['white', 'orange', 'blue', 'white'],
      ['yellow', 'white', 'orange', 'orange'],
      ['orange', 'orange', 'white', 'white'],
      ['orange', 'orange', 'green', 'blue']
    ]
  },

  {
    id: 'example_2',
    ready: true,
    image: 'images/examples/example_2.png',

    maze: [
      ['orange', 'yellow', 'white', 'blue'],
      ['blue', 'white', 'orange', 'orange'],
      ['orange', 'orange', 'orange', 'white'],
      ['green', 'white', 'blue', 'white']
    ]
  },

  {
    id: 'example_3',
    ready: true,
    image: 'images/examples/example_3.png',

    maze: [
      ['white', 'orange', 'white', 'white'],
      ['yellow', 'orange', 'orange', 'white'],
      ['orange', 'white', 'blue', 'orange'],
      ['blue', 'orange', 'green', 'white']
    ]
  }
];