// Each matrix lists rows from top to bottom,
// and cells within each row from left to right.
//
// Match the matrix to your final blank PNG.
// Set ready: true when the image and matrix are complete.

export default [
  {
    id: 'example_1',
    ready: true,
    image: 'images/examples/example_1_p.png',

    maze: [
      ['orange', 'white', 'orange', 'white'],
      ['yellow', 'blue', 'blue', 'orange'],
      ['orange', 'white', 'blue', 'white'],
      ['blue', 'orange', 'green', 'white']
    ]
  },

  {
    id: 'example_2',
    ready: true,
    image: 'images/examples/example_2_p.png',

    maze: [
      ['orange', 'yellow', 'white', 'blue'],
      ['blue', 'white', 'orange', 'white'],
      ['orange', 'blue', 'orange', 'white'],
      ['green', 'orange', 'white', 'blue']
    ]
  },

  {
    id: 'example_3',
    ready: true,
    image: 'images/examples/example_3_p.png',

    maze: [
      ['white', 'orange', 'white', 'blue'],
      ['yellow', 'blue', 'white', 'blue'],
      ['orange', 'orange', 'blue', 'white'],
      ['blue', 'white', 'orange', 'green']
    ]
  }
];