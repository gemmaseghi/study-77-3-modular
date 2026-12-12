// Use blank grid PNGs: the application draws the path dots.
//
// Coordinates are [row, column], starting at [0, 0].
// Match each colour matrix to your final PNG.
// Then set ready: true.

export default [
  {
    id: 'grid_1',
    ready: true,
    image: 'images/forced_choice/grid_1.png',

    maze: [
      ['white', 'white', 'yellow', 'orange'],
      ['orange', 'orange', 'white', 'orange'],
      ['orange', 'white', 'blue', 'blue'],
      ['white', 'blue', 'orange', 'green']
    ],

    paths: [
      {
        id: 'grid_1_incorrect_split',
        cells: [
          [3, 3],
          [2, 3],
          [0, 3],
          [0, 2]
        ]
      },
      {
        id: 'grid_1_incorrect_white',
        cells: [
          [3, 3],
          [3, 2],
          [2, 2],
          [1, 2],
          [0, 2]
        ]
      },
      {
        id: 'grid_1_diagonal',
        cells: [
          [3, 3],
          [2, 2],
          [1, 1],
          [0, 2]
        ]
      },
      {
        id: 'grid_1_non_diagonal',
        cells: [
          [3, 3],
          [2, 3],
          [1, 3],
          [0, 3],
          [0, 2]
        ]
      }
    ]
  },

  {
    id: 'grid_2',
    ready: true,
    image: 'images/forced_choice/grid_2.png',

    maze: [
      ['blue', 'white', 'orange', 'yellow'],
      ['white', 'orange', 'orange', 'orange'],
      ['orange', 'white', 'blue', 'orange'],
      ['white', 'blue', 'green', 'white']
    ],

    paths: [
      {
        id: 'grid_2_incorrect_end.png',
        cells: [
          [3, 2],
          [2, 2],
          [1, 2],
          [1, 1]
        ]
      },
      {
        id: 'grid_2_mixed',
        cells: [
          [3, 2],
          [2, 3],
          [1, 3],
          [0, 3]
        ]
      },
      {
        id: 'grid_2_diagonal',
        cells: [
          [3, 2],
          [2, 3],
          [1, 2],
          [0, 3]
        ]
      },
      {
        id: 'grid_2_non_diagonal',
        cells: [
          [3, 2],
          [2, 2],
          [1, 2],
          [0, 2],
          [0, 3]
        ]
      }
    ]
  },

  {
    id: 'grid_3',
    ready: true,
    image: 'images/forced_choice/grid_3.png',

    maze: [
      ['white', 'blue', 'blue', 'white'],
      ['yellow', 'orange', 'orange', 'orange'],
      ['white', 'blue', 'white', 'green'],
      ['orange', 'white', 'orange', 'orange']
    ],

    paths: [
      {
        id: 'grid_3_incorrect_split',
        cells: [
          [2, 3],
          [1, 3],
          [1, 1],
          [1, 0]
        ]
      },
      {
        id: 'grid_3_incorrect_white',
        cells: [
          [2, 3],
          [2, 2],
          [2, 1],
          [2, 0],
          [1, 0]
        ]
      },
      {
        id: 'grid_3_diagonal',
        cells: [
          [2, 3],
          [1, 2],
          [0, 1],
          [1, 0]
        ]
      },
      {
        id: 'grid_3_non_diagonal',
        cells: [
          [2, 3],
          [1, 3],
          [1, 2],
          [1, 1],
          [1, 0]
        ]
      }
    ]
  }
];