// Objective scoring is independent of the instruction condition.
export const gameRules = { oddColour: 'orange', evenColour: 'blue', correctPoints: 1, incorrectPoints: 0, helpCost: 0.5 };
export const allowedColour = round => round % 2 === 1 ? gameRules.oddColour : gameRules.evenColour;
export const colourAt = (maze, cell) =>
  Array.isArray(cell) && cell.length === 2 && cell.every(Number.isInteger) && maze[cell[0]]
    ? maze[cell[0]][cell[1]] : undefined;
export const adjacent = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1;
export const evaluatePath = (maze, path, round) => {
  const reasons = [];
  const cells = Array.isArray(path) ? path : [];
  const colours = cells.map(cell => colourAt(maze, cell));
  if (cells.length < 2) reasons.push('too_short');
  if (colours.some(c => !c)) reasons.push('invalid_coordinate');
  if (colours[0] !== 'green') reasons.push('start_not_green');
  if (colours[colours.length - 1] !== 'yellow') reasons.push('end_not_yellow');
  if (!reasons.includes('invalid_coordinate') && cells.some((cell, i) => i > 0 && !adjacent(cells[i - 1], cell))) reasons.push('disconnected');
  if (colours.includes('white')) reasons.push('white_cell');
  if (colours.some(c => ['orange', 'blue'].includes(c) && c !== allowedColour(round))) reasons.push('wrong_colour');
  const correct = reasons.length === 0;
  return { correct, points: correct ? gameRules.correctPoints : gameRules.incorrectPoints,
    reasons, colours, allowedColour: allowedColour(round) };
};
