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
  const names = [...text.matchAll(/export const (\w+)/g)].map((x) => x[1]);

  text = text
    .replace(
      /import\s+\*\s+as\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/g,
      (_, n, f) => `const ${n}=require('${f}');`
    )
    .replace(
      /import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?/g,
      (_, n, f) => `const {${n}}=require('${f}');`
    )
    .replace(
      /import\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/g,
      (_, n, f) => `const ${n}=require('${f}').default;`
    )
    .replace(/export default /g, 'module.exports.default = ')
    .replace(/export const /g, 'const ');

  m._compile(
    text + '\n' + names.map((n) => `exports.${n}=${n};`).join('\n'),
    file
  );
}

Module._extensions['.js'] = (m, f) =>
  f.startsWith(src + path.sep)
    ? compile(m, f, fs.readFileSync(f, 'utf8'))
    : original(m, f);

Module._extensions['.vue'] = (m, f) => {
  const s = compiler.parseComponent(fs.readFileSync(f, 'utf8'));
  assert.deepEqual(compiler.compile(s.template.content).errors, [], f);
  compile(m, f, s.script.content);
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
  questionnaire: 'Questionnaire'
};

async function run(condition) {
  Object.keys(require.cache)
    .filter((k) => k.startsWith(src + path.sep))
    .forEach((k) => delete require.cache[k]);

  global.window = {
    location: {
      search: `?condition=${condition}&preview=1`
    },
    crypto: require('crypto').webcrypto,
    scrollTo() {}
  };

  const { session, parseSession } = require('../src/config/sessionConfig');
  const { getContent } = require('../src/content');
  const { makePlan } = require('../src/config/studyFlows');
  const {
    materialIssues,
    validateSubmission
  } = require('../src/config/validation');
  const { normalizeRows, csvText } = require('../src/runtime');
  const { shuffle } = require('../src/utils/randomize');

  const originalOrder = [1, 2, 3, 4];

  assert.deepEqual(shuffle(originalOrder, () => 0), [2, 3, 4, 1]);
  assert.deepEqual(originalOrder, [1, 2, 3, 4]);

  [
    '?condition=9',
    '?study=full-feedback',
    '?examples=0',
    '?version=1a',
    '?condition=1&condition=2'
  ].forEach((search) => assert(parseSession(search).errors.length));

  assert.equal(parseSession('?mode=prolific').mode, 'prolific');
  assert.equal(
    parseSession('?mode=prolific&preview=1').mode,
    'debug'
  );

  const content = JSON.parse(JSON.stringify(getContent(condition)));
  assert.equal(content.condition.id, condition);

  const plan = makePlan(session, content);

  const expectedInstructionCount =
  String(condition) === '2' ? 3 : 4;

  assert.deepEqual(
    plan.map((s) => s.kind),
    [
      ...Array(expectedInstructionCount).fill('instruction'),
      'confidence',
      'path',
      'path',
      'path',
      'summary',
      'judgments',
      'judgments',
      'judgments',
      'confidence',
      'questionnaire'
    ]
  );

  [...content.examples, ...content.forcedChoice].forEach((g) => {
    g.ready = true;
  });

  assert.deepEqual(materialIssues(session, content, plan), []);

  content.forcedChoice[0].paths[0].cells.push([99, 99]);
  assert(materialIssues(session, content, plan).length);
  content.forcedChoice[0].paths[0].cells.pop();

  const rows = [];
  let screens = 0;

  const magpie = {
    addTrialData: (r) => rows.push(r),
    addExpData() {},
    getAllData: () => rows,
    nextScreen() {
      screens++;
    }
  };

  for (const step of plan) {
    const opts =
      require('../src/components/' + names[step.kind] + '.vue').default;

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

    const before = screens;

    if (step.kind === 'instruction') {
      // Pages with an image must wait until it loads.
      if (step.page.image) {
        vm.next();
        assert.equal(screens, before);

        // Simulate the image's ready event.
        vm.imageReady = true;
        await tick();
      }

      vm.next();
    }
    if (step.kind === 'confidence') {
      const firstValue = {
        '1': 0,
        '2': 73,
        '3': 100
      }[condition];

      if (step.id === 'confidence_final') {
        assert.equal(vm.value, firstValue);
        assert.equal(vm.initialValue, firstValue);
        assert.equal(vm.previousValue, firstValue);
      }

      vm.value =
        step.id === 'confidence_initial'
          ? firstValue
          : 40;

      vm.next();
      vm.next();
    }

    if (step.kind === 'path') {
      vm.next();
      assert.equal(screens, before);

      vm.imageReady = true;
      await tick();

      vm.selectCell([3, 0]);
      vm.selectCell([2, 1]);

      assert.deepEqual(
        JSON.parse(JSON.stringify(vm.path)),
        [[3, 0], [2, 1]]
      );

      vm.selectCell([0, 3]);
      assert.equal(vm.path.length, 2);

      vm.reset();
      assert.equal(vm.path.length, 0);

      // White cells are not blocked or corrected.
      vm.selectCell([0, 0]);
      vm.selectCell([0, 1]);
      assert.equal(vm.path.length, 2);

      assert(!vm.canContinue);

      vm.explanation = 'First line.\nA "quoted", second line.';

      let prevented = false;

      vm.preventInsertion({
        inputType: 'insertFromPaste',
        preventDefault() {
          prevented = true;
        }
      });

      assert(prevented);
      assert(vm.canContinue);

      vm.next();
      vm.next();
    }

    if (step.kind === 'summary') {
      vm.next();
      assert.equal(screens, before);

      vm.summary = 'First rule.\nSecond, "quoted" rule.';
      vm.next();
      vm.next();
    }

    if (step.kind === 'judgments') {
      assert.deepEqual(
        [...step.paths.map((p) => p.id)].sort(),
        [...step.grid.paths.map((p) => p.id)].sort()
      );

      const order = step.paths.map((p) => p.id);

      step.paths.forEach((p) => {
        vm.loaded[p.id] = true;
      });

      await tick();

      step.paths.slice(0, 3).forEach((p) => {
        vm.answers[p.id] = 'correct';
      });

      assert(!vm.canContinue);

      vm.answers[step.paths[3].id] = 'dont_know';
      assert(vm.canContinue);

      vm.next();
      vm.next();

      const saved = rows.find(
        (r) =>
          r.trial_type === 'path_judgments' &&
          r.step_id === step.id
      );

      assert.deepEqual(
        JSON.parse(saved.path_display_order_json),
        order
      );

      assert.equal(
        JSON.parse(saved.path_judgments_json)[3].position,
        'bottom_right'
      );

      assert.equal(
        saved[step.paths[3].id + '_answer'],
        'dont_know'
      );
    }

    if (step.kind === 'questionnaire') {
      assert(!vm.canContinue);

      vm.advance();
      assert.equal(vm.pageIndex, 0);

      vm.answers.from_colour = 'green';
      vm.answers.to_colour = 'yellow';
      vm.answers.allowed_cells = 'coloured_only';
      vm.answers.movement = 'all';

      assert(vm.canContinue);
      vm.advance();
      await Vue.nextTick();

      assert.equal(vm.pageIndex, 1);

      vm.answers.odd_trial_cells = 'orange_only';
      vm.answers.even_trial_cells = 'blue_only';
      vm.answers.retrospective = 'not_considered';
      
      assert(vm.canContinue);

      vm.advance();
      await Vue.nextTick();
    }

    assert.equal(screens, before + 1, step.id);

    vm.$destroy();
    await tick();
  }

  assert(validateSubmission(rows, plan));

  assert(
    !validateSubmission(
      rows.filter((r) => r.trial_type !== 'questionnaire'),
      plan
    )
  );

  const firstExample = rows.find(
    (r) => r.trial_type === 'path_example'
  );

  assert.equal(
    JSON.parse(firstExample.explanation_original_json),
    'First line.\nA "quoted", second line.'
  );

  assert.deepEqual(
    JSON.parse(firstExample.path_json),
    [[0, 0], [0, 1]]
  );

  assert.deepEqual(
    JSON.parse(firstExample.path_colours_json),
    content.examples[0].maze[0].slice(0, 2)
  );

  const q = rows.find((r) => r.trial_type === 'questionnaire');

  assert.equal(
    JSON.parse(q.questionnaire_answers_json).retrospective,
    'not_considered'
  );

  assert.deepEqual(
    JSON.parse(q.movement_option_order_json),
    plan
      .find((step) => step.kind === 'questionnaire')
      .movementOptions.map((option) => option.value)
  );

  assert.equal(
    JSON.parse(
      rows.find((r) => r.trial_type === 'rules_summary')
        .rule_summary_original_json
    ),
    'First rule.\nSecond, "quoted" rule.'
  );

  rows.push({ undefined_field: undefined });

  const exported = magpie.getAllData();

  assert(
    exported.every(
      (r) => Object.keys(r).length === Object.keys(exported[0]).length
    )
  );

  assert.equal(exported[0].undefined_field, 'NA');

  assert.equal(
    normalizeRows([{ a: 0 }, { a: false }])[0].a,
    0
  );

  assert.equal(
    csvText(exported).split('\r\n').length,
    exported.length + 1
  );

  assert(
    rows
      .filter((r) => r.row_type === 'phase_timing')
      .every(
        (r) =>
          r.duration_ms >= 0 &&
          r.visible_duration_ms <= r.duration_ms + 1
      )
  );

  require('../src/App.vue');

  console.log(
    'PASS condition ' + condition +
    ': flow, paths, random orders, required answers, timing, export.'
  );
}

(async () => {
  for (const condition of ['1', '2', '3']) {
    await run(condition);
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});