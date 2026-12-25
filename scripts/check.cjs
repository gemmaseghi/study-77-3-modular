// Local checks only: no server submissions.

const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const Module = require('module');
const Vue = require('vue');
const compiler = require('vue-template-compiler');

Vue.config.silent = true;

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');
const original = Module._extensions['.js'];

function compile(m, file, text) {
  const names = [...text.matchAll(/export const (\w+)/g)].map(
    match => match[1]
  );

  text = text
    .replace(
      /import\s+\*\s+as\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/g,
      (_, name, file) => `const ${name}=require('${file}');`
    )
    .replace(
      /import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?/g,
      (_, names, file) => `const {${names}}=require('${file}');`
    )
    .replace(
      /import\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/g,
      (_, name, file) =>
        `const ${name}=require('${file}').default;`
    )
    .replace(/export default /g, 'module.exports.default = ')
    .replace(/export const /g, 'const ');

  m._compile(
    text +
      '\n' +
      names.map(name => `exports.${name}=${name};`).join('\n'),
    file
  );
}

Module._extensions['.js'] = (m, file) =>
  file.startsWith(src + path.sep)
    ? compile(m, file, fs.readFileSync(file, 'utf8'))
    : original(m, file);

Module._extensions['.vue'] = (m, file) => {
  const component = compiler.parseComponent(
    fs.readFileSync(file, 'utf8')
  );

  assert.deepEqual(
    compiler.compile(component.template.content).errors,
    [],
    file
  );

  compile(m, file, component.script.content);
};

global.document = {
  hidden: false,
  visibilityState: 'visible',
  addEventListener() {},
  removeEventListener() {}
};

const tick = () => Vue.nextTick();

const names = {
  instruction: 'InstructionPage',
  confidence: 'ConfidenceSlider',
  path: 'PathExample',
  judgments: 'PathJudgments',
  summary: 'RulesSummary',
  questionnaire: 'Questionnaire',
  break: 'BreakScreen',
  game: 'GameRound',
  communication: 'Communication'
};

// Find a continuous path using the specified colours.
function route(maze, allowed, requireWhite = false) {
  const start = maze
    .flatMap((row, r) =>
      row.map((colour, col) =>
        colour === 'green' ? [r, col] : null
      )
    )
    .find(Boolean);

  const queue = [[start]];
  const seen = new Set();

  while (queue.length) {
    const currentPath = queue.shift();
    const [r, c] = currentPath[currentPath.length - 1];

    const white = currentPath.some(
      ([a, b]) => maze[a][b] === 'white'
    );

    const key = r + ',' + c + ',' + white;

    if (seen.has(key)) continue;
    seen.add(key);

    if (maze[r][c] === 'yellow') {
      if (!requireWhite || white) return currentPath;
      continue;
    }

    for (
      let a = Math.max(0, r - 1);
      a <= Math.min(maze.length - 1, r + 1);
      a++
    ) {
      for (
        let b = Math.max(0, c - 1);
        b <= Math.min(maze[0].length - 1, c + 1);
        b++
      ) {
        const alreadyVisited = currentPath.some(
          ([x, y]) => a === x && b === y
        );

        if (
          allowed.includes(maze[a][b]) &&
          !alreadyVisited
        ) {
          queue.push([...currentPath, [a, b]]);
        }
      }
    }
  }

  throw Error('No matching path');
}

async function mount(name, step, magpie) {
  const opts = require(
    '../src/components/' + name + '.vue'
  ).default;

  const vm = new Vue({
    ...opts,

    propsData: { step },

    computed: {
      ...opts.computed,

      $magpie() {
        return magpie;
      }
    },

    render(h) {
      return h('div');
    }
  });

  vm.$mount();
  await tick();

  return vm;
}

async function run(condition, study) {
  // Reload experiment modules for each study/condition.
  Object.keys(require.cache)
    .filter(key => key.startsWith(src + path.sep))
    .forEach(key => delete require.cache[key]);

  global.window = {
    location: {
      search:
        `?condition=${condition}&study=${study}&preview=1`
    },

    crypto: require('crypto').webcrypto,

    scrollTo() {}
  };

  const {
    session,
    parseSession
  } = require('../src/config/sessionConfig');

  const { getContent } = require('../src/content');
  const { makePlan } = require('../src/config/studyFlows');

  const {
    materialIssues,
    validateSubmission
  } = require('../src/config/validation');

  const { evaluatePath } = require('../src/gameRules');

  const {
    normalizeRows,
    csvText
  } = require('../src/runtime');

  const { shuffle } = require('../src/utils/randomize');

  // Randomization must operate on a copy.
  const order = [1, 2, 3, 4];

  assert.deepEqual(
    shuffle(order, () => 0),
    [2, 3, 4, 1]
  );

  assert.deepEqual(order, [1, 2, 3, 4]);

  // Session configuration.
  [
    '?condition=9',
    '?study=after-safe',
    '?examples=0',
    '?version=1a',
    '?condition=1&condition=2'
  ].forEach(query => {
    assert(parseSession(query).errors.length);
  });

  assert.equal(
    parseSession('?mode=prolific').mode,
    'prolific'
  );

  assert.equal(
    parseSession('?mode=prolific&preview=1').mode,
    'debug'
  );

  const content = getContent(condition, study);
  const plan = makePlan(session, content);

  assert.deepEqual(
    materialIssues(session, content, plan),
    []
  );

  assert.deepEqual(
    plan.slice(0, 3).map(step => step.id),
    ['welcome', 'instructions_rules', 'task_instructions']
  );

  // Check the complete screen sequence.
  const kinds = plan.map(step => step.kind);

  if (study === 'initial') {
    assert.deepEqual(kinds, [
      'instruction',
      'instruction',
      'instruction',
      'confidence',
      'path',
      'path',
      'path',
      'break',
      'summary',
      'break',
      ...Array(8).fill('judgments'),
      'break',
      'confidence',
      'questionnaire'
    ]);

    const cells = content.forcedChoice[0].paths[0].cells;

    cells.push([99, 99]);
    assert(materialIssues(session, content, plan).length);
    cells.pop();
  } else {
    const expected = [
      'instruction',
      'instruction',
      'instruction',
      'confidence', // After instructions.

      'path',
      'path',
      'path',

      'break',
      ...Array(3).fill('judgments'),

      'summary',
      'confidence', // After the first rules summary.
      'break'
    ];

    for (let round = 1; round <= 8; round++) {
      expected.push('game', 'confidence');

      if (
        round === 2 &&
        study === 'full-communication'
      ) {
        expected.push('communication');
      }
    }

    expected.push('break', 'questionnaire');

    assert.deepEqual(kinds, expected);
  }

  // Check the three pre-game judgment grids.
  const preGameTypes = [
    ['orange', 'white'],
    ['orange', 'blue'],
    ['mixed', 'blue']
  ];

  assert.equal(content.gameJudgments.length, 3);

  content.gameJudgments.forEach((grid, i) => {
    assert.deepEqual(
      grid.paths.map(path => path.type),
      preGameTypes[i]
    );

    grid.paths.forEach(path => {
      const result = evaluatePath(
        grid.maze,
        path.cells,
        i + 1
      );

      assert(!result.reasons.includes('start_not_green'));
      assert(!result.reasons.includes('end_not_yellow'));
      assert(!result.reasons.includes('disconnected'));
      assert(!result.reasons.includes('invalid_coordinate'));

      assert.equal(
        new Set(
          path.cells.map(cell => cell.join(','))
        ).size,
        path.cells.length
      );

      if (path.type === 'white') {
        assert(result.reasons.includes('white_cell'));

        assert.equal(
          result.colours.filter(
            colour => colour === 'white'
          ).length,
          1
        );

        assert.deepEqual(
          result.reasons,
          ['white_cell']
        );
      } else {
        assert(!result.reasons.includes('white_cell'));

        const internal = new Set(
          result.colours.filter(
            colour => !['green', 'yellow'].includes(colour)
          )
        );

        assert.deepEqual(
          [...internal].sort(),
          path.type === 'mixed'
            ? ['blue', 'orange']
            : [path.type]
        );
      }
    });
  });

  if (study !== 'initial') {
    assert.equal(
      plan.filter(step => step.kind === 'judgments').length,
      3
    );

    const firstGame = plan.findIndex(
      step => step.kind === 'game'
    );

    assert(
      plan
        .filter(step => step.kind === 'judgments')
        .every(step => plan.indexOf(step) < firstGame)
    );

    assert.deepEqual(
      plan
        .filter(step => step.kind === 'judgments')
        .map(step => step.round),
      [1, 2, 3]
    );

    assert.equal(plan[firstGame].round, 1);

    const invalid =
      content.gameJudgments[0].paths[0].cells;

    invalid.push([99, 99]);
    assert(materialIssues(session, content, plan).length);
    invalid.pop();

    const missing = content.gameJudgments.pop();

    assert(
      materialIssues(session, content, plan).some(
        issue => issue.includes('three pre-game')
      )
    );

    content.gameJudgments.push(missing);

    const taskPage = content.condition.pages.find(
      page => page.id === 'task_instructions'
    );

    assert(
      taskPage,
      'Task instructions page is missing.'
    );

    assert(
      Array.isArray(taskPage.paragraphs) &&
      taskPage.paragraphs.some(text => text.trim()),
      'Task instructions must contain text.'
    );

    // Rebuilding content must not append duplicate instructions.
    const originalParagraphs = [...taskPage.paragraphs];

    const again = getContent(
      condition,
      study
    ).condition.pages.find(
      page => page.id === 'task_instructions'
    );

    assert(
      again,
      'Task instructions page is missing.'
    );

    assert.deepEqual(
      again.paragraphs,
      originalParagraphs,
      'Repeated calls to getContent changed the task instructions.'
    );
  }

  // Game grids must support paths of either colour.
  for (const [i, grid] of content.trials.entries()) {
    for (const colour of ['orange', 'blue']) {
      const selectedPath = route(
        grid.maze,
        [colour, 'green', 'yellow']
      );

      const expectedColour =
        i % 2 === 0 ? 'orange' : 'blue';

      assert.equal(
        evaluatePath(
          grid.maze,
          selectedPath,
          i + 1
        ).points,
        colour === expectedColour ? 1 : 0
      );

      assert.equal(
        evaluatePath(
          grid.maze,
          selectedPath.slice(0, -1),
          i + 1
        ).points,
        0
      );
    }

    assert.equal(
      evaluatePath(
        grid.maze,
        [[99, 99]],
        i + 1
      ).points,
      0
    );

    const whitePath = route(
      grid.maze,
      ['green', 'yellow', 'white', 'blue', 'orange'],
      true
    );

    assert.equal(
      evaluatePath(
        grid.maze,
        whitePath,
        i + 1
      ).points,
      0
    );
  }

  // Representation-study judgment path types.
  const expectedTypes = [
    ['white', 'orange'],
    ['blue', 'orange'],
    ['split', 'blue'],
    ['no_end', 'mixed'],
    ['blue', 'orange'],
    ['orange', 'white'],
    ['mixed', 'blue'],
    ['blue', 'orange']
  ];

  content.forcedChoice.forEach((grid, i) => {
    assert.deepEqual(
      grid.paths.map(path => path.type),
      expectedTypes[i]
    );

    grid.paths.forEach(path => {
      const result = evaluatePath(
        grid.maze,
        path.cells,
        i + 1
      );

      if (path.type === 'white') {
        assert(result.reasons.includes('white_cell'));
      }

      if (path.type === 'split') {
        assert(result.reasons.includes('disconnected'));
      }

      if (path.type === 'no_end') {
        assert(result.reasons.includes('end_not_yellow'));
      }

      if (path.type === 'mixed') {
        assert(
          result.colours.includes('orange') &&
          result.colours.includes('blue')
        );
      }
    });
  });

  const rows = [];
  let screens = 0;

  const magpie = {
    addTrialData: row => rows.push(row),

    addExpData() {},

    getAllData: () => rows,

    currentScreenIndex: 0,

    nextScreen(target) {
      screens++;

      this.currentScreenIndex =
        target === undefined
          ? this.currentScreenIndex + 1
          : target;
    }
  };

  let previousConfidence = null;

  // Simulate completing every screen.
  for (const step of plan) {
    const vm = await mount(
      names[step.kind],
      step,
      magpie
    );

    const before = screens;

    if (step.kind === 'instruction') {
      assert.equal(
        vm.canGoBack,
        step.index > 1
      );

      if (step.page.image) {
        vm.next();
        assert.equal(screens, before);

        vm.imageReady = true;
        await tick();
      }

      vm.next();
      vm.next();
    }

    if (step.kind === 'break') {
      vm.next();
      vm.next();
    }

    if (step.kind === 'confidence') {
      if (
        step.occasion === 'before_questionnaire' ||
        (
          step.occasion === 'after_round' &&
          step.round > 1
        )
      ) {
        assert.equal(vm.value, previousConfidence);
      }

      vm.value =
        step.occasion === 'after_instructions'
          ? 0
          : 40;

      previousConfidence = vm.value;

      vm.next();
      vm.next();
    }

    if (step.kind === 'path') {
      vm.imageReady = true;
      await tick();

      const selectedPath = route(
        step.trial.maze,
        ['green', 'yellow', 'blue', 'orange', 'white'],
        true
      );

      vm.selectCell(selectedPath[1]);

      assert.equal(vm.path.length, 0);
      assert(vm.notice.includes('green'));

      vm.selectCell(selectedPath[0]);

      vm.explanation =
        'First line.\nSecond "quoted" line.';

      vm.next();

      assert.equal(screens, before);
      assert(vm.notice.includes('yellow'));

      // This may be rejected as a non-neighbour.
      vm.selectCell(
        selectedPath[selectedPath.length - 1]
      );

      vm.reset();

      selectedPath.forEach(
        cell => vm.selectCell(cell)
      );

      assert.deepEqual(
        JSON.parse(JSON.stringify(vm.path)),
        selectedPath
      );

      let prevented = false;

      vm.preventInsertion({
        inputType: 'insertFromPaste',

        preventDefault() {
          prevented = true;
        }
      });

      assert(prevented);

      vm.next();
      vm.next();
    }

    if (step.kind === 'summary') {
      vm.next();
      assert.equal(screens, before);

      vm.summary = 'Rule one.\nRule two.';

      vm.next();
      vm.next();
    }

    if (step.kind === 'judgments') {
      assert.equal(step.paths.length, 2);

      for (const path of step.paths) {
        assert.deepEqual(
          path.options.map(option => option.value).sort(),
          ['correct', 'dont_know', 'incorrect']
        );

        vm.loaded[path.id] = true;
      }

      await tick();

      vm.answers[step.paths[0].id] = 'correct';
      assert(!vm.canContinue);

      vm.answers[step.paths[1].id] = 'dont_know';
      assert(vm.canContinue);

      vm.next();
      vm.next();

      const row = rows.find(
        item =>
          item.trial_type === 'path_judgments' &&
          item.step_id === step.id
      );

      const saved = JSON.parse(
        row.path_judgments_json
      );

      assert.deepEqual(
        saved.map(item => item.position),
        ['left', 'right']
      );

      assert.deepEqual(
        saved.map(item => item.id),
        step.paths.map(path => path.id)
      );

      saved.forEach((item, i) => {
        assert.deepEqual(
          item.option_order,
          step.paths[i].options.map(
            option => option.value
          )
        );
      });
    }

    if (step.kind === 'game') {
      vm.imageReady = true;
      await tick();

      const maze = step.trial.maze;

      const allowed =
        step.round % 2 === 1 ? 'orange' : 'blue';

      const other =
        allowed === 'orange' ? 'blue' : 'orange';

      const right = route(
        maze,
        [allowed, 'green', 'yellow']
      );

      const wrong = route(
        maze,
        [other, 'green', 'yellow']
      );

      const scoreBeforeHelp = vm.balance.score;

      // Enforce the start and end cells.
      vm.selectCell(right[1]);

      assert.equal(vm.path.length, 0);
      assert(vm.notice.includes('green'));

      vm.selectCell(right[0]);
      vm.submit();

      assert.equal(vm.stage, 'select');
      assert(vm.notice.includes('yellow'));

      // Each new round has one shared help allowance.
      assert(
        vm.canUseHelp,
        'New round must offer help.'
      );

      assert.equal(vm.helpUsedThisRound, false);
      assert.equal(vm.testCost, 0);
      assert.equal(vm.rulesCost, 0);

      if (step.round === 1) {
        // Cancelling before feedback preserves help.
        vm.startTest();
        await tick();

        vm.cancelTest();
        await tick();

        assert(
          vm.canUseHelp,
          'Cancelled test consumed help.'
        );

        assert.equal(vm.balance.testUses, 0);
      }

      // Test paths on odd rounds; reread on even rounds.
      if (step.round % 2 === 1) {
        vm.startTest();
        await tick();

        // Only green is selected: no feedback yet.
        vm.testPath();

        assert.equal(vm.helpUsedThisRound, false);

        // Round 3 also checks incorrect test feedback.
        vm.testSelection =
          step.round === 3 ? wrong : right;

        vm.testPath();
        vm.testPath();

        await tick();

        assert.equal(
          vm.stage,
          'test_feedback',
          vm.saveError
        );

        assert.equal(
          vm.testResult.points,
          step.round === 3 ? 0 : 1
        );
      } else {
        vm.openRules();
        vm.openRules();

        await tick();

        assert.equal(
          vm.stage,
          'rules',
          vm.saveError
        );

        assert.deepEqual(
          step.rulesSummary,
          content.rulesSummary
        );
      }

      vm.closeHelp();
      await tick();

      assert.equal(
        vm.path.length,
        1,
        'Help changed the main path.'
      );

      assert.equal(
        vm.balance.score,
        scoreBeforeHelp
      );

      assert.equal(
        vm.balance.testUses,
        Math.ceil(step.round / 2)
      );

      assert.equal(
        vm.balance.rulesUses,
        Math.floor(step.round / 2)
      );

      assert(vm.helpUsedThisRound);
      assert(!vm.canUseHelp);

      // Both help options must now remain blocked.
      vm.startTest();
      vm.openRules();

      await tick();

      assert.equal(vm.stage, 'select');

      assert.equal(
        rows.filter(
          row =>
            row.trial_type === 'help_use' &&
            row.step_id === step.id
        ).length,
        1,
        'A round recorded more than one help use.'
      );

      vm.reset();

      assert(
        !vm.canUseHelp,
        'Reset restored the help allowance.'
      );

      // Incorrect submission in round 1, correct thereafter.
      (step.round === 1 ? wrong : right).forEach(
        cell => vm.selectCell(cell)
      );

      vm.submit();
      vm.submit();

      assert.equal(
        vm.stage,
        'feedback',
        vm.saveError
      );

      await tick();

      vm.next();
      vm.next();
    }

    if (step.kind === 'communication') {
      assert.equal(step.round, 2);
      assert.equal(vm.messageOpened, false);

      const options = step.message.replyOptions;

      assert.equal(options.length, 5);

      assert.equal(
        new Set(
          options.map(option => option.value)
        ).size,
        5
      );

      assert(
        options.every(
          option =>
            typeof option.label === 'string' &&
            option.label.trim()
        ),
        'Fill in all five communication reply labels in settings.js.'
      );

      const displayedOrder = options.map(
        option => option.value
      );

      const displayedOptions = JSON.parse(
        JSON.stringify(options)
      );

      // Test the shuffle deterministically. A normal random
      // shuffle can occasionally retain the original order.
      const {
        communication
      } = require('../src/content/settings');

      const originalOptions = JSON.parse(
        JSON.stringify(communication.replyOptions)
      );

      const originalRandom = Math.random;
      let controlledPlan;

      try {
        Math.random = () => 0;
        controlledPlan = makePlan(session, content);
      } finally {
        Math.random = originalRandom;
      }

      const controlledOptions = controlledPlan.find(
        item => item.kind === 'communication'
      ).message.replyOptions;

      assert.deepEqual(
        controlledOptions.map(option => option.value),
        shuffle(
          originalOptions.map(option => option.value),
          () => 0
        ),
        'Reply options are not shuffled in makePlan.'
      );

      assert.deepEqual(
        communication.replyOptions,
        originalOptions
      );

      assert.deepEqual(
        [...displayedOrder].sort(),
        originalOptions
          .map(option => option.value)
          .sort()
      );

      // Cannot send before reading the message.
      vm.reply = options[0].value;
      vm.send();

      assert.equal(screens, before);

      vm.readMessage();
      vm.readMessage();

      await tick();

      assert.equal(vm.messageOpened, true);

      assert.equal(
        rows.filter(
          row =>
            row.trial_type === 'communication_opened'
        ).length,
        1
      );

      // Reading the message must not reshuffle the replies.
      assert.deepEqual(
        step.message.replyOptions.map(
          option => option.value
        ),
        displayedOrder
      );

      // Empty and unknown choices must be blocked.
      for (const invalid of ['', 'invalid_option']) {
        vm.reply = invalid;

        assert(!vm.canSendReply);

        vm.send();
        assert.equal(screens, before);
      }

      // Every configured option must be selectable.
      for (const option of options) {
        vm.reply = option.value;
        assert(vm.canSendReply);
      }

      vm.reply = options[0].value;

      vm.send();
      vm.send();

      const saved = rows.find(
        row => row.trial_type === 'player_reply'
      );

      assert(saved, 'Selected reply was not saved.');

      assert.equal(
        saved.reply_format,
        'single_choice'
      );

      assert.equal(
        saved.player_reply_choice,
        options[0].value
      );

      assert.equal(
        saved.player_reply,
        options[0].label
      );

      assert.deepEqual(
        JSON.parse(saved.reply_option_order_json),
        displayedOrder
      );

      assert.deepEqual(
        JSON.parse(saved.reply_options_json),
        displayedOptions
      );
    }

    if (step.kind === 'questionnaire') {
      assert(!vm.canContinue);

      vm.advance();

      assert.equal(vm.pageIndex, 0);

      if (vm.isGame) {
        assert.equal(vm.pageCount, 4);

        // Page 1: post-game rules summary.
        vm.answers.rule_summary_after_game = '   ';
        assert(!vm.canContinue);

        vm.answers.rule_summary_after_game =
          'Start on green.\nFinish on yellow.';

        assert(vm.canContinue);

        vm.advance();
        await tick();

        assert.equal(vm.pageIndex, 1);

        // Page 2: suspected missing/incorrect rule.
        vm.answers.suspected = 'yes';
        assert(!vm.canContinue);

        vm.answers.suspected_rule = 'A colour rule.';
        assert(vm.canContinue);

        vm.advance();
        await tick();

        assert.equal(vm.pageIndex, 2);
      }

      // Basic-rules page in both study formats.
      Object.assign(vm.answers, {
        from_colour: 'green',
        to_colour: 'yellow',
        allowed_cells: 'coloured_only',
        movement: 'all'
      });

      assert(
        vm.canContinue,
        JSON.stringify(
          {
            study,
            condition,
            step: step.id,
            pageIndex: vm.pageIndex,
            basicPageIndex: vm.basicPageIndex,
            pageCount: vm.pageCount,
            answers: vm.answers
          },
          null,
          2
        )
      );

      // Advance before answering the parity questions.
      vm.advance();
      await tick();

      assert.equal(
        vm.pageIndex,
        vm.basicPageIndex + 1
      );

      Object.assign(vm.answers, {
        odd_trial_cells: 'orange_only',
        even_trial_cells: 'blue_only'
      });

      if (!vm.isGame) {
        assert(!vm.canContinue);

        vm.answers.retrospective = 'not_considered';
      }

      assert(vm.canContinue);

      vm.advance();
      vm.advance();

      await tick();
    }

    // Repeated clicks must advance only once.
    assert.equal(
      screens,
      before + 1,
      study + ' ' + condition + ' ' + step.id
    );

    vm.$destroy();
    await tick();
  }

  // Validate the completed submission.
  assert(
    validateSubmission(rows, plan),
    study + ' ' + condition + ' validates'
  );

  assert(
    !validateSubmission(
      rows.filter(
        row => row.trial_type !== 'questionnaire'
      ),
      plan
    )
  );

  if (study !== 'initial') {
    assert(
      !validateSubmission(
        rows.filter(
          row => row.trial_type !== 'path_judgments'
        ),
        plan
      )
    );

    assert.equal(
      rows.filter(
        row => row.trial_type === 'path_judgments'
      ).length,
      3
    );

    assert.equal(
      rows.filter(
        row => row.trial_type === 'game_submission'
      ).length,
      8
    );

    assert.equal(
      rows.findLast(
        row => row.trial_type === 'game_round'
      ).total_score,
      7
    );

    const helpRows = rows.filter(
      row => row.trial_type === 'help_use'
    );

    // This test uses one help option in each round:
    // four path tests and four rules rereads.
    assert.equal(helpRows.length, 8);

    assert.equal(
      new Set(
        helpRows.map(row => row.step_id)
      ).size,
      8
    );

    assert.equal(
      helpRows.filter(
        row => row.help_type === 'test'
      ).length,
      4
    );

    assert.equal(
      helpRows.filter(
        row => row.help_type === 'rules'
      ).length,
      4
    );

    assert(
      helpRows.every(
        row =>
          row.help_policy === 'once_per_round_free' &&
          row.help_cost === 0 &&
          row.help_is_free === true &&
          row.free_token_used === false &&
          row.score_before === row.score_after
      )
    );

    // Nonzero help costs must fail validation.
    const tampered = JSON.parse(
      JSON.stringify(rows)
    );

    tampered.find(
      row => row.trial_type === 'help_use'
    ).help_cost = 99;

    assert(!validateSubmission(tampered, plan));

    // Reject all combinations of two help uses in one round.
    for (const firstType of ['test', 'rules']) {
      for (const secondType of ['test', 'rules']) {
        const duplicate = JSON.parse(
          JSON.stringify(rows)
        );

        const index = duplicate.findIndex(
          row =>
            row.trial_type === 'help_use' &&
            row.help_type === firstType
        );

        const first = duplicate[index];

        const extra = {
          ...first,
          help_type: secondType
        };

        if (secondType === 'test') {
          const step = plan.find(
            item => item.id === first.step_id
          );

          const colour =
            step.round % 2 === 1 ? 'orange' : 'blue';

          const cells = route(
            step.trial.maze,
            [colour, 'green', 'yellow']
          );

          extra.tested_path_json = JSON.stringify(cells);

          extra.test_points = evaluatePath(
            step.trial.maze,
            cells,
            step.round
          ).points;
        }

        duplicate.splice(index + 1, 0, extra);

        // Keep counters valid so rejection tests the round
        // limit rather than an inconsistent use number.
        const counts = {
          test: 0,
          rules: 0
        };

        duplicate.forEach(row => {
          if (row.trial_type === 'help_use') {
            row.use_number = ++counts[row.help_type];
          }
        });

        assert(
          !validateSubmission(duplicate, plan),
          firstType +
            ' followed by ' +
            secondType +
            ' in one round was accepted.'
        );
      }
    }
  }

  // Previous navigation and revisits must not duplicate
  // instruction completion records.
  const welcome = plan[0];
  const nav = plan[1];

  magpie.currentScreenIndex = 1;

  let vm = await mount(
    'InstructionPage',
    nav,
    magpie
  );

  vm.back();

  assert.equal(magpie.currentScreenIndex, 0);

  vm.$destroy();

  vm = await mount(
    'InstructionPage',
    welcome,
    magpie
  );

  vm.imageReady = true;
  await tick();

  vm.next();
  vm.$destroy();

  assert(
    rows.some(
      row => row.trial_type === 'instruction_page_revisit'
    )
  );

  assert(validateSubmission(rows, plan));

  // Export normalization and multiline-text preservation.
  rows.push({ undefined_field: undefined });

  const exported = normalizeRows(rows);

  assert(
    exported.every(
      row =>
        Object.keys(row).length ===
        Object.keys(exported[0]).length
    )
  );

  assert.equal(
    csvText(exported).split('\r\n').length,
    exported.length + 1
  );

  assert.equal(
    normalizeRows([{ a: 0 }, { a: false }])[0].a,
    0
  );

  assert.equal(
    JSON.parse(
      rows.find(
        row => row.trial_type === 'path_example'
      ).explanation_original_json
    ),
    'First line.\nSecond "quoted" line.'
  );

  assert(
    rows
      .filter(
        row => row.row_type === 'phase_timing'
      )
      .every(
        row =>
          row.duration_ms >= 0 &&
          row.visible_duration_ms <= row.duration_ms + 1
      )
  );

  require('../src/App.vue');

  console.log(
    'PASS ' +
      study +
      ' condition ' +
      condition +
      ': flow, scoring, help ledger, endpoint guidance, ' +
      'random orders, text, timing, export.'
  );
}

(async () => {
  for (const study of [
    'initial',
    'full-feedback',
    'full-communication'
  ]) {
    for (const condition of ['1', '2', '3']) {
      await run(condition, study);
    }
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});