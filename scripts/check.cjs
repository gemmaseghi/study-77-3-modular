// All tests are local: no server submissions.
const fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict'),
  Module = require('module');
const Vue = require('vue'),
  compiler = require('vue-template-compiler');
Vue.config.silent = true;
const root = path.resolve(__dirname, '..'),
  src = path.join(root, 'src');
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
const componentNames = {
  instruction: 'InstructionPage',
  briefing: 'Briefing',
  prediction: 'ScorePrediction',
  feedback: 'ScoreFeedback',
  confidence: 'ConfidenceSlider',
  'message-intro': 'Communication',
  message: 'Communication',
  reply: 'Communication',
  summary: 'RulesSummary',
  questionnaire: 'Questionnaire'
};
async function run(condition, study, omit, answerYes) {
  for (const k of Object.keys(require.cache))
    if (k.startsWith(src + path.sep)) delete require.cache[k];
  global.window = {
    location: {
      search: `?condition=${condition}&study=${study}&preview=1${
        omit ? '&examples=0' : ''
      }`
    },
    crypto: require('crypto').webcrypto,
    scrollTo() {}
  };
  const { session, parseSession } = require('../src/config/sessionConfig');
  const { getContent } = require('../src/content');
  const content = getContent(condition);
  const { makePlan, questionnairePages } = require('../src/config/studyFlows');
  const {
    materialIssues,
    validateSubmission
  } = require('../src/config/validation');
  const { normalizeRows, csvText } = require('../src/runtime');
  assert(parseSession('?condition=9').errors.length);
  assert(parseSession('?study=full-feedback&examples=1').errors.length);
  assert(parseSession('?version=1a').errors.length);
  assert.equal(parseSession('?mode=prolific').mode, 'prolific');
  assert.equal(parseSession('?mode=prolific&preview=1').mode, 'debug');
  const plan = makePlan(session, content);
  assert(
    materialIssues(session, content, plan).length > 0,
    'starter must not silently collect'
  );
  const feedbackExpected =
    study === 'initial' ? 0 : study === 'full-feedback' ? 22 : 8;
  const trialExpected =
    study === 'initial' ? 0 : study === 'after-safe' ? 8 : 22;
  const exampleExpected = session.examplesEnabled ? 3 : 0;
  assert.equal(
    plan.filter((s) => s.kind === 'prediction').length,
    trialExpected + exampleExpected
  );
  assert.equal(
    plan.filter((s) => s.kind === 'feedback').length,
    feedbackExpected
  );
  assert.equal(
    plan.filter((s) => s.kind === 'confidence').length,
    1 + trialExpected + (exampleExpected ? 1 : 0)
  );
  assert.equal(new Set(plan.map((s) => s.id)).size, plan.length);
  if (study === 'full-communication') {
    const start = plan.findIndex((s) => s.kind === 'message-intro');
    assert.equal(plan[start - 1].id, 'trial_08_confidence');
    assert(!plan.slice(start).some((s) => s.kind === 'feedback'));
    assert.equal(plan[start + 3].id, 'trial_09_prediction');
  }
  // Synthetic scores for testing; never written into the delivered content.
  content.condition.pages.forEach((p) => {
    p.ready = true;
    p.paragraphs = ['Ready'];
  });
  content.communication.ready = true;
  content.trials.forEach((t, i) => {
    t.ready = true;
    t.correctScore = i === 0 ? 0 : -6;
  });
  content.examples.forEach((t) => {
    t.ready = true;
  });
  assert.deepEqual(materialIssues(session, content, plan), []);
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
    const opts = require('../src/components/' +
      componentNames[step.kind] +
      '.vue').default;
    const vm = new Vue({
      ...opts,
      propsData: { step },
      beforeCreate() {
        this.$magpie = magpie;
      },
      render(h) {
        return h('div');
      }
    });
    vm.$mount();
    await tick();
    const before = screens;
    if (step.kind === 'instruction') vm.next();
    if (step.kind === 'briefing')
      vm.finish({ trial_type: 'examples_briefing' });
    if (step.kind === 'prediction') {
      vm.submit();
      assert.equal(screens, before);
      vm.imageReady = true;
      await tick();
      vm.score = '';
      vm.submit();
      assert.equal(screens, before);
      vm.score = 'Infinity';
      assert(!vm.canSubmit);
      vm.score = step.round === 1 ? '0' : '-6';
      if (step.example) {
        vm.explanation = '   ';
        assert(!vm.canSubmit);
        vm.explanation = 'Add the colours.\nA "quoted", second line.';
      }
      assert(vm.canSubmit);
      vm.submit();
      vm.submit();
    }
    if (step.kind === 'feedback') {
      assert.equal(vm.prediction, step.round === 1 ? 0 : -6);
      vm.next();
    }
    if (step.kind === 'confidence') {
      vm.value = step.round ? 100 : 0;
      vm.next();
      vm.next();
    }
    if (step.kind === 'message-intro') {
      vm.open();
      vm.open();
    }
    if (step.kind === 'message') vm.read();
    if (step.kind === 'reply') {
      vm.reply = '   ';
      vm.send();
      assert.equal(screens, before);
      vm.reply = 'Why?\nCan you explain?';
      vm.send();
      vm.send();
    }
    if (step.kind === 'summary') {
      vm.next();
      assert.equal(screens, before);
      vm.summary = 'First rule.\nSecond, "quoted" rule.';
      vm.next();
    }
    if (step.kind === 'questionnaire') {
      assert.deepEqual(vm.pages, questionnairePages(session));
      while (!vm.finished) {
        const page = vm.page;
        const a = vm.answers;
        assert(!vm.canContinue);
        vm.advance();
        assert.equal(vm.page, page);
        if (page === 'common') {
          a.start_colour = 'red';
          a.end_colour = 'green';
          a.endpoints_included = 'ignore';
          a.white_included = 'consider';
          Object.keys(a.colours).forEach((c) => {
            a.colours[c] = '0';
          });
          assert(vm.canContinue);
          a.colours.orange = '6';
          assert(!vm.canContinue);
          a.colours.orange = '-5';
        }
        if (page === 'unexpected') {
          a.unexpected = answerYes ? 'yes' : 'no';
          if (answerYes) {
            assert(!vm.canContinue);
            a.unexpected_why = 'Something changed.\nI was surprised.';
          }
        }
        if (page === 'combination') a.combination = 'multiply';
        if (page === 'message-evaluation') {
          a.message_correct = answerYes ? 'yes' : 'no';
          assert(!vm.canContinue);
          a.message_why = 'Because of the explanation.\nI have questions.';
        }
        if (page === 'meta') a.meta = 'not_considered';
        assert(vm.canContinue);
        vm.advance();
        await tick();
      }
      vm.advance();
    }
    assert.equal(screens, before + 1, step.id + ' advanced exactly once');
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
  const q = rows.find((r) => r.trial_type === 'questionnaire');
  assert.equal(q.endpoints_included, 'ignore');
  assert.equal(q.white_included, 'consider');
  assert.equal(
    q.message_correct,
    study === 'full-communication' ? (answerYes ? 'yes' : 'no') : 'not_asked'
  );
  assert.equal(
    q.meta_answer,
    study === 'full-feedback' && condition === '1'
      ? 'not_asked'
      : 'not_considered'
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
      (r) =>
        JSON.stringify(Object.keys(r)) ===
        JSON.stringify(Object.keys(exported[0]))
    )
  );
  assert.equal(exported[0].undefined_field, 'NA');
  assert.equal(normalizeRows([{ a: 0 }, { a: false }, { b: null }])[0].a, 0);
  const csv = csvText(exported);
  assert.equal(csv.split('\r\n').length, exported.length + 1);
  assert(
    rows
      .filter((r) => r.row_type === 'phase_timing')
      .every(
        (r) => r.duration_ms >= 0 && r.visible_duration_ms <= r.duration_ms + 1
      )
  );
  console.log(
    'PASS ' +
      session.versionId +
      ' (' +
      (answerYes ? 'yes' : 'no') +
      ' branches)'
  );
}
(async () => {
  for (const c of ['1', '2', '3'])
    for (const study of [
      'initial',
      'after-safe',
      'full-feedback',
      'full-communication'
    ])
      for (const omit of ['initial', 'after-safe'].includes(study)
        ? [false, true]
        : [false])
        for (const yes of [false, true]) await run(c, study, omit, yes);
  for (const name of fs.readdirSync(path.join(src, 'components')))
    if (name.endsWith('.vue')) require(path.join(src, 'components', name));
  require('../src/App.vue');
  console.log(
    'PASS all 18 configurations, both conditional-answer branches, templates, timing, duplicate guards and normalized exports.'
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
