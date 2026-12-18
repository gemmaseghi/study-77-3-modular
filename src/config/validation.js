import { evaluatePath, gameRules } from '../gameRules';
export const materialIssues = (session, content, plan) => {
  const issues = [];
  if (content.condition.id !== session.condition) issues.push('Instruction condition ID mismatch.');
  if (content.condition.pages.length !== 3) issues.push('Provide welcome, rules and task instruction pages.');
  if (content.examples.length !== 3) issues.push('Provide three examples.');
  if (session.study === 'initial' && content.forcedChoice.length !== 8) issues.push('Provide eight comparison grids.');
  if (session.study !== 'initial' && content.gameJudgments.length !== 3) issues.push('Provide three pre-game comparison grids.');
  if (session.study !== 'initial' && content.trials.length !== 8) issues.push('Provide eight game grids.');
  if (new Set(plan.map(s => s.id)).size !== plan.length) issues.push('Step IDs must be unique.');
  content.condition.pages.forEach(p => {
    if (!p.ready || !p.paragraphs.some(t => t.trim())) issues.push(p.id + ': complete the instructions.');
  });
  const pathIds = [];
  const judgmentGrids = session.study === 'initial' ? content.forcedChoice : content.gameJudgments;
  const grids = [...content.examples, ...judgmentGrids, ...(session.study === 'initial' ? [] : content.trials)];
  grids.forEach(grid => {
    if (!grid.ready || !grid.image) issues.push(grid.id + ': match the PNG and matrix, then set ready: true.');
    const m = grid.maze;
    if (!Array.isArray(m) || !m.length || !Array.isArray(m[0]) || !m[0].length || !m.every(row => Array.isArray(row) && row.length === m[0].length)) {
      issues.push(grid.id + ': invalid colour matrix.'); return;
    }
    const colours = m.flat();
    if (colours.some(c => !['white', 'orange', 'blue', 'green', 'yellow'].includes(c)) ||
      colours.filter(c => c === 'green').length !== 1 || colours.filter(c => c === 'yellow').length !== 1) {
      issues.push(grid.id + ': use known colours and exactly one green and one yellow cell.');
    }
    if (judgmentGrids.includes(grid)) {
      if (!Array.isArray(grid.paths) || grid.paths.length !== 2) { issues.push(grid.id + ': provide two paths.'); return; }
      grid.paths.forEach(p => {
        pathIds.push(p.id);
        if (!Array.isArray(p.cells) || p.cells.length < 2 || !p.cells.every(cell =>
          Array.isArray(cell) && cell.length === 2 && cell.every(Number.isInteger) &&
          cell[0] >= 0 && cell[0] < m.length && cell[1] >= 0 && cell[1] < m[0].length)) {
          issues.push(p.id + ': provide at least two valid coordinates inside the grid.');
        }
        // Deliberately wrong paths are allowed: do not validate their correctness here.
      });
    }
  });
  if (pathIds.some(id => !id) || new Set(pathIds).size !== pathIds.length) issues.push('Path IDs must be nonempty and unique.');
  return issues;
};

export const validateSubmission = (rows, plan) => {
  if (!Array.isArray(rows) || !rows.length) return false;
  try {
    const types = { instruction: 'instruction_page', confidence: 'confidence_response', path: 'path_example',
      summary: 'rules_summary', judgments: 'path_judgments', questionnaire: 'questionnaire',
      break: 'break_screen', game: 'game_round', communication: 'player_reply' };
    if (!Object.entries(types).every(([kind, type]) => {
      const expected = plan.filter(s => s.kind === kind), actual = rows.filter(r => r.trial_type === type);
      return actual.length === expected.length && expected.every(s => actual.filter(r => r.step_id === s.id).length === 1);
    })) return false;
    const q = plan.find(s => s.kind === 'questionnaire');
    const count = q.variant === 'game' ? 3 : 2;
    const pages = rows.filter(r => r.trial_type === 'questionnaire_page');
    if (pages.length !== count || !Array.from({ length: count }, (_, i) => i + 1).every(n =>
      pages.filter(r => Number(r.questionnaire_page) === n).length === 1)) return false;
    for (const step of plan.filter(s => s.kind === 'judgments')) {
      const row = rows.find(r => r.trial_type === 'path_judgments' && r.step_id === step.id);
      const answers = JSON.parse(row.path_judgments_json);
      if (answers.length !== 2 || !step.paths.every(p => answers.some(a => a.id === p.id && p.options.some(o => o.value === a.answer)))) return false;
    }
    const gameSteps = plan.filter(s => s.kind === 'game');
    const submissions = rows.filter(r => r.trial_type === 'game_submission');
    if (submissions.length !== gameSteps.length) return false;
    let score = 0; const uses = { test: 0, rules: 0 }; const submitted = new Set();
    for (const row of rows) {
      if (!['help_use', 'game_submission'].includes(row.trial_type)) continue;
      const step = gameSteps.find(s => s.id === row.step_id);
      if (!step || submitted.has(step.id) || Number(row.round_number) !== step.round || Number(row.score_before) !== score) return false;
      if (row.trial_type === 'help_use') {
        if (!Object.prototype.hasOwnProperty.call(uses, row.help_type)) return false;
        const cost = gameRules.helpCost;
        if (Number(row.help_cost) !== cost || Number(row.use_number) !== ++uses[row.help_type]) return false;
        if (row.help_type === 'test' && evaluatePath(step.trial.maze, JSON.parse(row.tested_path_json), step.round).points !== Number(row.test_points)) return false;
        score -= cost;
      } else {
        const result = evaluatePath(step.trial.maze, JSON.parse(row.path_json), step.round);
        if (Number(row.points_earned) !== result.points) return false;
        score += result.points; submitted.add(step.id);
      }
      if (Number(row.score_after) !== score) return false;
    }
    if (gameSteps.some(s => !submitted.has(s.id))) return false;
    const finalRound = rows.filter(r => r.trial_type === 'game_round').slice(-1)[0];
    return !finalRound || Number(finalRound.total_score) === score;
  } catch (e) { return false; }
};
