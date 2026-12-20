// Three judgment rounds before the scored game in feedback and communication.
// Coordinates are zero-based [row, column]. These images are separate from
// both the representation judgments and the eight scored game grids.
export const gameJudgmentInstructions =
  ' ';

export const gameJudgmentsIntroduction = {
  title: 'First task completed!',
  paragraphs: [
    'Congratulations on finishing the first task. When you’re ready, click on "Next" to start the second task.',
  ]
};

export default [
  {
    id: 'pre_game_judgments_1',
    ready: true,
    image: 'images/game-judgments/grid_1.1.png',
    maze: [
      ["orange", "blue", "yellow", "white"],
      ["blue", "white", "orange", "orange"],
      ["green", "orange", "orange", "white"],
      ["white", "blue", "white", "blue"],
    ],
    paths: [
      {
        id: 'pre_game_1_orange',
        type: 'orange',
        cells: [[2, 0], [2, 1], [1, 2], [0, 2]]
      },
      {
        id: 'pre_game_1_white',
        type: 'white',
        cells: [[2, 0], [2, 1], [1, 1], [0, 2]]
      },
    ]
  },
  {
    id: 'pre_game_judgments_2',
    ready: true,
    image: 'images/game-judgments/grid_1.2.png',
    maze: [
      ["white", "orange", "yellow", "orange"],
      ["orange", "white", "white", "blue"],
      ["white", "orange", "blue", "white"],
      ["blue", "white", "green", "orange"],
    ],
    paths: [
      {
        id: 'pre_game_2_orange',
        type: 'orange',
        cells: [[3, 2], [2, 1], [1, 0], [0, 1], [0, 2]]
      },
      {
        id: 'pre_game_2_blue',
        type: 'blue',
        cells: [[3, 2], [2, 2], [1, 3], [0, 2]]
      },
    ]
  },
  {
    id: 'pre_game_judgments_3',
    ready: true,
    image: 'images/game-judgments/grid_1.3.png',
    maze: [
      ["green", "blue", "blue", "white"],
      ["orange", "white", "orange", "blue"],
      ["white", "orange", "blue", "white"],
      ["blue", "white", "orange", "yellow"],
    ],
    paths: [
      {
        id: 'pre_game_3_mixed',
        type: 'mixed',
        cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [3, 3]]
      },
      {
        id: 'pre_game_3_blue',
        type: 'blue',
        cells: [[0, 0], [0, 1], [0, 2], [1, 3], [2, 2], [3, 3]]
      },
    ]
  },
];
