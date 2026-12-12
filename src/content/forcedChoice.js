// Use blank grid PNGs: the application draws the path dots.
//
// Coordinates are [row, column], starting at [0, 0].
// Match each colour matrix to your final PNG.
// Then set ready: true.

export default [
  {
    id: 'grid_1',
    ready: true,
    image: 'images/forced_choice/grid_1_p.png',

    maze: [
      ['white', 'white', 'yellow', 'blue'],
      ['orange', 'blue', 'white', 'orange'],
      ['orange', 'white', 'blue', 'orange'],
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
          [2, 3],
          [1, 3],
          [1, 2],
          [0, 2]
        ]
      },
      {
        id: 'grid_1_blue_only',
        cells: [
          [3, 3],
          [2, 2],
          [1, 1],
          [0, 2]
        ]
      },
      {
        id: 'grid_1_orange_only',
        cells: [
          [3, 3],
          [2, 3],
          [1, 3],
          [0, 2]
        ]
      }
    ]
  },

  {
    id: 'grid_2',
    ready: true,
    image: 'images/forced_choice/grid_2_p.png',

    maze: [
      ['orange', 'white', 'blue', 'yellow'],
      ['white', 'blue', 'white', 'orange'],
      ['orange', 'blue', 'orange', 'white'],
      ['white', 'white', 'green', 'blue']
    ],

    paths: [
      {
        id: 'grid_2_orange_only',
        cells: [
          [3, 2],
          [2, 2],
          [1, 3],
          [0, 3]
        ]
      },
      {
        id: 'grid_2_incorrect_white',
        cells: [
          [3, 2],
          [2, 3],
          [1, 2],
          [0, 3]
        ]
      },
      {
        id: 'grid_2_blue_only',
        cells: [
          [3, 2],
          [2, 1],
          [1, 1],
          [0, 2],
          [0, 3]
        ]
      },
      {
        id: 'grid_2_incorrect_end',
        cells: [
          [3, 2],
          [2, 2],
          [1, 3],
        ]
      }
    ]
  },

  {
    id: 'grid_3',
    ready: true,
    image: 'images/forced_choice/grid_3_p.png',

    maze: [
      ['blue', 'white', 'white', 'orange'],
      ['yellow', 'orange', 'blue', 'white'],
      ['white', 'blue', 'orange', 'green'],
      ['orange', 'white', 'blue', 'white']
    ],

    paths: [
      {
        id: 'grid_3_blue_only',
        cells: [
          [2, 3],
          [1, 2],
          [2, 1],
          [1, 0]
        ]
      },
      {
        id: 'grid_3_orange_only',
        cells: [
          [2, 3],
          [2, 2],
          [1, 1],
          [1, 0]
        ]
      },
      {
        id: 'grid_3_incorrect_white',
        cells: [
          [2, 3],
          [1, 2],
          [0, 1],
          [1, 0]
        ]
      },
      {
        id: 'grid_3_mixed',
        cells: [
          [2, 3],
          [2, 2],
          [1, 2],
          [1, 1],
          [1, 0]
        ]
      }
    ]
  }
];