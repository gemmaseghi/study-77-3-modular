import { evaluatePath, gameRules } from '../gameRules';

export const materialIssues = (session, content, plan) => {
  const issues = [];
  const initial = session.study === 'initial';

  if (content.condition.id !== session.condition) {
    issues.push('Instruction condition ID mismatch.');
  }

  if (content.condition.pages.length !== 3) {
    issues.push(
      'Provide welcome, rules and task instruction pages.'
    );
  }

  if (content.examples.length !== 3) {
    issues.push('Provide three examples.');
  }

  if (initial && content.forcedChoice.length !== 8) {
    issues.push('Provide eight comparison grids.');
  }

  if (!initial && content.gameJudgments.length !== 3) {
    issues.push('Provide three pre-game comparison grids.');
  }

  if (!initial && content.trials.length !== 8) {
    issues.push('Provide eight game grids.');
  }

  if (new Set(plan.map(step => step.id)).size !== plan.length) {
    issues.push('Step IDs must be unique.');
  }

  content.condition.pages.forEach(page => {
    if (
      !page.ready ||
      !page.paragraphs.some(text => text.trim())
    ) {
      issues.push(page.id + ': complete the instructions.');
    }
  });

  const pathIds = [];

  const judgmentGrids = initial
    ? content.forcedChoice
    : content.gameJudgments;

  const grids = [
    ...content.examples,
    ...judgmentGrids,
    ...(initial ? [] : content.trials)
  ];

  grids.forEach(grid => {
    if (!grid.ready || !grid.image) {
      issues.push(
        grid.id +
        ': match the PNG and matrix, then set ready: true.'
      );
    }

    const maze = grid.maze;

    const validMatrix =
      Array.isArray(maze) &&
      maze.length > 0 &&
      Array.isArray(maze[0]) &&
      maze[0].length > 0 &&
      maze.every(
        row =>
          Array.isArray(row) &&
          row.length === maze[0].length
      );

    if (!validMatrix) {
      issues.push(grid.id + ': invalid colour matrix.');
      return;
    }

    const colours = maze.flat();

    const knownColours = [
      'white',
      'orange',
      'blue',
      'green',
      'yellow'
    ];

    if (
      colours.some(colour => !knownColours.includes(colour)) ||
      colours.filter(colour => colour === 'green').length !== 1 ||
      colours.filter(colour => colour === 'yellow').length !== 1
    ) {
      issues.push(
        grid.id +
        ': use known colours and exactly one green and one yellow cell.'
      );
    }

    if (judgmentGrids.includes(grid)) {
      if (
        !Array.isArray(grid.paths) ||
        grid.paths.length !== 2
      ) {
        issues.push(grid.id + ': provide two paths.');
        return;
      }

      grid.paths.forEach(path => {
        pathIds.push(path.id);

        const validCells =
          Array.isArray(path.cells) &&
          path.cells.length >= 2 &&
          path.cells.every(
            cell =>
              Array.isArray(cell) &&
              cell.length === 2 &&
              cell.every(Number.isInteger) &&
              cell[0] >= 0 &&
              cell[0] < maze.length &&
              cell[1] >= 0 &&
              cell[1] < maze[0].length
          );

        if (!validCells) {
          issues.push(
            path.id +
            ': provide at least two valid coordinates inside the grid.'
          );
        }

        // Deliberately incorrect judgment paths are allowed.
        // Only their coordinates are checked here.
      });
    }
  });

  if (
    pathIds.some(id => !id) ||
    new Set(pathIds).size !== pathIds.length
  ) {
    issues.push('Path IDs must be nonempty and unique.');
  }

  return issues;
};

export const validateSubmission = (rows, plan) => {
  if (
    !Array.isArray(rows) ||
    !rows.length ||
    !Array.isArray(plan) ||
    !plan.length
  ) {
    return false;
  }

  try {
    // Each planned step must have exactly one completion record.
    const types = {
      instruction: 'instruction_page',
      confidence: 'confidence_response',
      path: 'path_example',
      summary: 'rules_summary',
      judgments: 'path_judgments',
      questionnaire: 'questionnaire',
      break: 'break_screen',
      game: 'game_round',
      communication: 'player_reply'
    };

    const completedStepsValid = Object.entries(types).every(
      ([kind, type]) => {
        const expected = plan.filter(
          step => step.kind === kind
        );

        const actual = rows.filter(
          row => row.trial_type === type
        );

        return (
          actual.length === expected.length &&
          expected.every(
            step =>
              actual.filter(
                row => row.step_id === step.id
              ).length === 1
          )
        );
      }
    );

    if (!completedStepsValid) return false;

    // Representation: two questionnaire pages.
    // Feedback/communication: four questionnaire pages.
    const questionnaire = plan.find(
      step => step.kind === 'questionnaire'
    );

    if (!questionnaire) return false;

    const pageCount =
      questionnaire.variant === 'game' ? 4 : 2;

    const pages = rows.filter(
      row => row.trial_type === 'questionnaire_page'
    );

    if (pages.length !== pageCount) return false;

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
      const matchingPages = pages.filter(
        row => Number(row.questionnaire_page) === pageNumber
      );

      if (matchingPages.length !== 1) return false;
    }

    // Each judgment screen must contain two valid answers.
    for (const step of plan.filter(
      item => item.kind === 'judgments'
    )) {
      const row = rows.find(
        item =>
          item.trial_type === 'path_judgments' &&
          item.step_id === step.id
      );

      const answers = JSON.parse(row.path_judgments_json);

      if (
        !Array.isArray(answers) ||
        answers.length !== 2
      ) {
        return false;
      }

      const validJudgments = step.paths.every(path =>
        answers.some(
          answer =>
            answer.id === path.id &&
            path.options.some(
              option => option.value === answer.answer
            )
        )
      );

      if (!validJudgments) return false;
    }

    const gameSteps = plan.filter(
      step => step.kind === 'game'
    );

    const submissions = rows.filter(
      row => row.trial_type === 'game_submission'
    );

    if (submissions.length !== gameSteps.length) {
      return false;
    }

    let score = 0;

    // Cumulative use numbers remain separate for each help type.
    const uses = {
      test: 0,
      rules: 0
    };

    const submitted = new Set();

    // Shared allowance: either help type consumes this round's use.
    const helpedSteps = new Set();

    for (const row of rows) {
      if (
        !['help_use', 'game_submission'].includes(row.trial_type)
      ) {
        continue;
      }

      const step = gameSteps.find(
        item => item.id === row.step_id
      );

      if (
        !step ||
        submitted.has(step.id) ||
        Number(row.round_number) !== step.round ||
        Number(row.score_before) !== score
      ) {
        return false;
      }

      if (row.trial_type === 'help_use') {
        // Reject any second help use in the same round,
        // whether it is the same help type or the other type.
        if (helpedSteps.has(step.id)) return false;

        helpedSteps.add(step.id);

        if (
          !Object.prototype.hasOwnProperty.call(
            uses,
            row.help_type
          )
        ) {
          return false;
        }

        const cost = gameRules.helpCost;

        uses[row.help_type] += 1;

        if (
          Number(row.help_cost) !== cost ||
          Number(row.use_number) !== uses[row.help_type]
        ) {
          return false;
        }

        if (row.help_type === 'test') {
          const result = evaluatePath(
            step.trial.maze,
            JSON.parse(row.tested_path_json),
            step.round
          );

          if (result.points !== Number(row.test_points)) {
            return false;
          }
        }

        score -= cost;

      } else {
        const result = evaluatePath(
          step.trial.maze,
          JSON.parse(row.path_json),
          step.round
        );

        if (Number(row.points_earned) !== result.points) {
          return false;
        }

        score += result.points;
        submitted.add(step.id);
      }

      if (Number(row.score_after) !== score) {
        return false;
      }
    }

    if (gameSteps.some(step => !submitted.has(step.id))) {
      return false;
    }

    const finalRound = rows
      .filter(row => row.trial_type === 'game_round')
      .slice(-1)[0];

    return (
      !finalRound ||
      Number(finalRound.total_score) === score
    );

  } catch (error) {
    return false;
  }
};