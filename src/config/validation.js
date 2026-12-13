export const materialIssues = (session, content, plan) => {
  const issues = [];

  if (content.condition.id !== session.condition) {
    issues.push('Instruction condition ID mismatch.');
  }

  const expectedPageCount =
    String(content.condition.id) === '2' ? 3 : 4;

  if (content.condition.pages.length !== expectedPageCount) {
    issues.push(
      `Condition ${content.condition.id} must contain ${expectedPageCount} pages, ` +
      'including the welcome page and task instructions.'
    );
  }

  if (content.examples.length !== 3) {
    issues.push('Provide three examples.');
  }

  if (content.forcedChoice.length !== 3) {
    issues.push('Provide three comparison grids.');
  }

  if (new Set(plan.map((s) => s.id)).size !== plan.length) {
    issues.push('Step IDs must be unique.');
  }

  content.condition.pages.forEach((p) => {
    if (!p.ready || !p.paragraphs.some((t) => t.trim())) {
      issues.push(p.id + ': complete the instructions.');
    }
  });

  const pathIds = [];

  [...content.examples, ...content.forcedChoice].forEach((grid) => {
    if (!grid.ready || !grid.image) {
      issues.push(
        grid.id + ': match the PNG and matrix, then set ready: true.'
      );
    }

    const m = grid.maze;

    const rectangular =
      Array.isArray(m) &&
      m.length > 0 &&
      Array.isArray(m[0]) &&
      m[0].length > 0 &&
      m.every((row) => Array.isArray(row) && row.length === m[0].length);

    if (!rectangular) {
      issues.push(grid.id + ': invalid colour matrix.');
      return;
    }

    const colours = m.flat();

    if (
      colours.some(
        (c) => !['white', 'orange', 'blue', 'green', 'yellow'].includes(c)
      ) ||
      colours.filter((c) => c === 'green').length !== 1 ||
      colours.filter((c) => c === 'yellow').length !== 1
    ) {
      issues.push(
        grid.id +
          ': use known colours and exactly one green and one yellow cell.'
      );
    }

    if (content.forcedChoice.includes(grid)) {
      if (!Array.isArray(grid.paths) || grid.paths.length !== 4) {
        issues.push(grid.id + ': provide four paths.');
        return;
      }

      grid.paths.forEach((p) => {
        pathIds.push(p.id);

        const valid =
          Array.isArray(p.cells) &&
          p.cells.length >= 2 &&
          p.cells.every((cell, i) => {
            if (!Array.isArray(cell) || cell.length !== 2) return false;

            const [r, c] = cell;

            return (
              Number.isInteger(r) &&
              Number.isInteger(c) &&
              r >= 0 &&
              c >= 0 &&
              r < m.length &&
              c < m[0].length
            );
          });

        if (!valid) {
          issues.push(p.id + ': provide at least two cells with valid coordinates inside the grid.');
        }
      });
    }
  });

  if (
    pathIds.some((id) => !id) ||
    new Set(pathIds).size !== pathIds.length
  ) {
    issues.push('Path IDs must be nonempty and unique.');
  }

  return issues;
};

export const validateSubmission = (rows, plan) => {
  if (!Array.isArray(rows) || !rows.length) return false;

  const types = {
    instruction: 'instruction_page',
    confidence: 'confidence_response',
    path: 'path_example',
    summary: 'rules_summary',
    judgments: 'path_judgments',
    questionnaire: 'questionnaire'
  };

  const complete = Object.entries(types).every(([kind, type]) => {
    const expected = plan.filter((s) => s.kind === kind);
    const actual = rows.filter((r) => r.trial_type === type);

    return (
      actual.length === expected.length &&
      expected.every(
        (s) => actual.filter((r) => r.step_id === s.id).length === 1
      )
    );
  });

  if (!complete) return false;

  const pages = rows.filter((r) => r.trial_type === 'questionnaire_page');

  return (
    pages.length === 2 &&
    [1, 2].every(
      (n) => pages.filter((r) => r.questionnaire_page === n).length === 1
    )
  );
};