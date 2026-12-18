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

const names = { instruction: 'InstructionPage', confidence: 'ConfidenceSlider', path: 'PathExample',
  judgments: 'PathJudgments', summary: 'RulesSummary', questionnaire: 'Questionnaire',
  break: 'BreakScreen', game: 'GameRound', communication: 'Communication' };

function route(maze, allowed, requireWhite = false) {
  const start = maze.flatMap((row, r) => row.map((c, col) => c === 'green' ? [r, col] : null)).find(Boolean);
  const queue = [[start]], seen = new Set();
  while (queue.length) {
    const p = queue.shift(), [r, c] = p[p.length - 1];
    const white = p.some(([a,b]) => maze[a][b] === 'white');
    const key = r + ',' + c + ',' + white;
    if (seen.has(key)) continue; seen.add(key);
    if (maze[r][c] === 'yellow') { if (!requireWhite || white) return p; continue; }
    for (let a = Math.max(0,r-1); a <= Math.min(maze.length-1,r+1); a++) {
      for (let b = Math.max(0,c-1); b <= Math.min(maze[0].length-1,c+1); b++) {
        if (allowed.includes(maze[a][b]) && !p.some(([x,y]) => a===x && b===y)) queue.push([...p,[a,b]]);
      }
    }
  }
  throw Error('No matching path');
}
async function mount(name, step, magpie) {
  const opts = require('../src/components/' + name + '.vue').default;
  const vm = new Vue({ ...opts, propsData: { step },
    computed: { ...opts.computed, $magpie() { return magpie; } }, render(h) { return h('div'); } });
  vm.$mount(); await tick(); return vm;
}

async function run(condition, study) {
  Object.keys(require.cache).filter(k => k.startsWith(src + path.sep)).forEach(k => delete require.cache[k]);
  global.window = { location: { search: `?condition=${condition}&study=${study}&preview=1` },
    crypto: require('crypto').webcrypto, scrollTo() {} };
  const { session, parseSession } = require('../src/config/sessionConfig');
  const { getContent } = require('../src/content');
  const { makePlan } = require('../src/config/studyFlows');
  const { materialIssues, validateSubmission } = require('../src/config/validation');
  const { evaluatePath } = require('../src/gameRules');
  const { normalizeRows, csvText } = require('../src/runtime');
  const { shuffle } = require('../src/utils/randomize');
  const order = [1,2,3,4]; assert.deepEqual(shuffle(order, () => 0), [2,3,4,1]); assert.deepEqual(order,[1,2,3,4]);
  ['?condition=9','?study=after-safe','?examples=0','?version=1a','?condition=1&condition=2'].forEach(q => assert(parseSession(q).errors.length));
  assert.equal(parseSession('?mode=prolific').mode, 'prolific');
  assert.equal(parseSession('?mode=prolific&preview=1').mode, 'debug');
  const content = getContent(condition, study), plan = makePlan(session, content);
  assert.deepEqual(materialIssues(session, content, plan), []);
  assert.deepEqual(plan.slice(0,3).map(s => s.id), ['welcome','instructions_rules','task_instructions']);
  const kinds = plan.map(s => s.kind);
  if (study === 'initial') {
    assert.deepEqual(kinds, ['instruction','instruction','instruction','confidence','path','path','path','break','summary','break',...Array(8).fill('judgments'),'break','confidence','questionnaire']);
    const cells = content.forcedChoice[0].paths[0].cells;
    cells.push([99,99]); assert(materialIssues(session, content, plan).length); cells.pop();
  } else {
    const expected=['instruction','instruction','instruction','path','path','path','break',...Array(3).fill('judgments'),'break'];
    for (let n=1;n<=8;n++) { expected.push('game','confidence'); if (n===2 && study==='full-communication') expected.push('communication'); }
    expected.push('break','questionnaire'); assert.deepEqual(kinds,expected);
  }
  const preGameTypes = [['orange','white'],['orange','blue'],['mixed','blue']];
  assert.equal(content.gameJudgments.length,3);
  content.gameJudgments.forEach((grid,i) => {
    assert.deepEqual(grid.paths.map(p=>p.type),preGameTypes[i]);
    grid.paths.forEach(p => {
      const result=evaluatePath(grid.maze,p.cells,i+1);
      assert(!result.reasons.includes('start_not_green'));
      assert(!result.reasons.includes('end_not_yellow'));
      assert(!result.reasons.includes('disconnected'));
      assert(!result.reasons.includes('invalid_coordinate'));
      assert.equal(new Set(p.cells.map(cell=>cell.join(','))).size,p.cells.length);
      if(p.type==='white') {
        assert(result.reasons.includes('white_cell'));
        assert.equal(result.colours.filter(c=>c==='white').length,1);
        assert.deepEqual(result.reasons,['white_cell']);
      } else {
        assert(!result.reasons.includes('white_cell'));
        const internal=new Set(result.colours.filter(c=>!['green','yellow'].includes(c)));
        assert.deepEqual([...internal].sort(),p.type==='mixed'?['blue','orange']:[p.type]);
      }
    });
  });
  if(study!=='initial') {
    assert.equal(plan.filter(s=>s.kind==='judgments').length,3);
    const firstGame=plan.findIndex(s=>s.kind==='game');
    assert(plan.filter(s=>s.kind==='judgments').every(s=>plan.indexOf(s)<firstGame));
    assert.deepEqual(plan.filter(s=>s.kind==='judgments').map(s=>s.round),[1,2,3]);
    assert.equal(plan[firstGame].round,1);
    const invalid=content.gameJudgments[0].paths[0].cells;
    invalid.push([99,99]);assert(materialIssues(session,content,plan).length);invalid.pop();
    const missing=content.gameJudgments.pop();
    assert(materialIssues(session,content,plan).some(s=>s.includes('three pre-game')));
    content.gameJudgments.push(missing);
    const taskPage=content.condition.pages.find(p=>p.id==='task_instructions');
    assert.equal(taskPage.paragraphs.filter(p=>p.includes('two pre-selected paths')).length,1);
    const again=getContent(condition,study).condition.pages.find(p=>p.id==='task_instructions');
    assert.equal(again.paragraphs.filter(p=>p.includes('two pre-selected paths')).length,1);
  }
  // Every game grid must support both mappings. White and disconnected paths never earn points.
  for (const [i,g] of content.trials.entries()) {
    for (const col of ['orange','blue']) {
      const p=route(g.maze,[col,'green','yellow']);
      assert.equal(evaluatePath(g.maze,p,i+1).points, col===(i%2===0?'orange':'blue')?1:0);
      assert.equal(evaluatePath(g.maze,p.slice(0,-1),i+1).points,0);
    }
    assert.equal(evaluatePath(g.maze,[[99,99]],i+1).points,0);
    assert.equal(evaluatePath(g.maze,route(g.maze,['green','yellow','white','blue','orange'],true),i+1).points,0);
  }
  const expectedTypes=[['white','orange'],['blue','orange'],['split','blue'],['no_end','mixed'],['blue','orange'],['orange','white'],['mixed','blue'],['blue','orange']];
  content.forcedChoice.forEach((g,i) => {
    assert.deepEqual(g.paths.map(p=>p.type),expectedTypes[i]);
    g.paths.forEach(p => {
      const r=evaluatePath(g.maze,p.cells,i+1);
      if (p.type==='white') assert(r.reasons.includes('white_cell'));
      if (p.type==='split') assert(r.reasons.includes('disconnected'));
      if (p.type==='no_end') assert(r.reasons.includes('end_not_yellow'));
      if (p.type==='mixed') assert(r.colours.includes('orange') && r.colours.includes('blue'));
    });
  });
  const rows=[]; let screens=0;
  const magpie={ addTrialData:r=>rows.push(r), addExpData(){}, getAllData:()=>rows,
    currentScreenIndex:0, nextScreen(target){screens++;this.currentScreenIndex=target===undefined?this.currentScreenIndex+1:target;} };
  let previousConfidence=null;
  for (const step of plan) {
    let vm=await mount(names[step.kind],step,magpie); const before=screens;
    if (step.kind==='instruction') {
      assert.equal(vm.canGoBack,step.index>1);
      if(step.page.image) {vm.next();assert.equal(screens,before);vm.imageReady=true;await tick();}
      vm.next();vm.next();
    }
    if (step.kind==='break') {vm.next();vm.next();}
    if (step.kind==='confidence') {
      if(step.occasion==='before_questionnaire' || (step.occasion==='after_round'&&step.round>1)) assert.equal(vm.value,previousConfidence);
      vm.value=step.occasion==='after_instructions'?0:40;
      previousConfidence=vm.value;vm.next();vm.next();
    }
    if (step.kind==='path') {
      vm.imageReady=true;await tick();
      const p=route(step.trial.maze,['green','yellow','blue','orange','white'],true);
      vm.selectCell(p[1]);assert.equal(vm.path.length,0);assert(vm.notice.includes('green'));
      vm.selectCell(p[0]);vm.explanation='First line.\nSecond "quoted" line.';
      vm.next();assert.equal(screens,before);assert(vm.notice.includes('yellow'));
      vm.selectCell(p[p.length-1]); // May be rejected as non-neighbour; reset below.
      vm.reset();p.forEach(cell=>vm.selectCell(cell));assert.deepEqual(JSON.parse(JSON.stringify(vm.path)),p);
      let prevented=false;vm.preventInsertion({inputType:'insertFromPaste',preventDefault(){prevented=true;}});assert(prevented);
      vm.next();vm.next();
    }
    if(step.kind==='summary') {vm.next();assert.equal(screens,before);vm.summary='Rule one.\nRule two.';vm.next();vm.next();}
    if(step.kind==='judgments') {
      assert.equal(step.paths.length,2);
      for (const p of step.paths) {assert.deepEqual(p.options.map(o=>o.value).sort(),['correct','dont_know','incorrect']);vm.loaded[p.id]=true;}
      await tick();vm.answers[step.paths[0].id]='correct';assert(!vm.canContinue);
      vm.answers[step.paths[1].id]='dont_know';assert(vm.canContinue);vm.next();vm.next();
      const row=rows.find(r=>r.trial_type==='path_judgments'&&r.step_id===step.id),saved=JSON.parse(row.path_judgments_json);
      assert.deepEqual(saved.map(r=>r.position),['left','right']);
      assert.deepEqual(saved.map(r=>r.id),step.paths.map(p=>p.id));
      saved.forEach((r,i)=>assert.deepEqual(r.option_order,step.paths[i].options.map(o=>o.value)));
    }
    if(step.kind==='game') {
      vm.imageReady=true;await tick();const m=step.trial.maze;
      const right=route(m,[step.round%2===1?'orange':'blue','green','yellow']);
      const wrong=route(m,[step.round%2===1?'blue':'orange','green','yellow']);
      vm.selectCell(right[1]);assert.equal(vm.path.length,0);assert(vm.notice.includes('green'));
      vm.selectCell(right[0]);vm.submit();assert.equal(vm.stage,'select');assert(vm.notice.includes('yellow'));
      if(step.round===1) {
        vm.startTest();await tick();vm.cancelTest();await tick();assert.equal(vm.balance.testUses,0);
        vm.startTest();await tick();vm.testPath();assert.equal(vm.balance.testUses,0);
        vm.testSelection=right;vm.testPath();vm.testPath();assert.equal(vm.balance.testUses,1);assert.equal(vm.balance.score,0);assert.equal(vm.stage,'test_feedback');
        await tick();vm.closeHelp();await tick();assert.equal(vm.path.length,1);
        vm.startTest();await tick();vm.testSelection=wrong;vm.testPath();await tick();
        assert.equal(vm.testResult.points,0);assert.equal(vm.balance.score,0);vm.closeHelp();await tick();
        vm.openRules();vm.openRules();await tick();assert.equal(vm.balance.rulesUses,1);assert.equal(vm.balance.score,0);
        assert.deepEqual(step.rulesSummary,content.rulesSummary);vm.closeHelp();await tick();
        vm.openRules();await tick();assert.equal(vm.balance.score,0);vm.closeHelp();await tick();
      } else if(step.round===2) {
        assert.equal(vm.testCost,0);assert.equal(vm.rulesCost,0);
        vm.startTest();await tick();vm.testSelection=right;vm.testPath();await tick();assert.equal(vm.balance.score,0);vm.closeHelp();await tick();
      }
      vm.reset();(step.round===1?wrong:right).forEach(cell=>vm.selectCell(cell));
      vm.submit();vm.submit();assert.equal(vm.stage,'feedback');await tick();vm.next();vm.next();
    }
    if(step.kind==='communication') {
      assert.equal(step.round,2);
      assert.equal(vm.messageOpened,false);
      assert.equal(vm.timingPhase,'communication_notification');
      vm.send();assert.equal(screens,before);vm.reply='My reply\nwith a second line.';
      vm.send();assert.equal(screens,before);
      vm.readMessage();vm.readMessage();await tick();
      assert.equal(vm.messageOpened,true);
      assert.equal(vm.timingPhase,'communication_reading_reply');
      assert.equal(rows.filter(r=>r.trial_type==='communication_opened').length,1);
      let prevented=false;vm.preventInsertion({inputType:'insertFromDrop',preventDefault(){prevented=true;}});assert(prevented);vm.send();vm.send();
    }
    if(step.kind==='questionnaire') {
      assert(!vm.canContinue);vm.advance();assert.equal(vm.pageIndex,0);
      if(vm.isGame) {
        vm.answers.noticed='yes';vm.answers.suspected='yes';assert(!vm.canContinue);
        vm.answers.noticed_details='Feedback differed.\nI checked again.';vm.answers.suspected_rule='A colour rule.';
        assert(vm.canContinue);vm.advance();await tick();assert.equal(vm.pageIndex,1);
      }
      Object.assign(vm.answers,{from_colour:'green',to_colour:'yellow',allowed_cells:'coloured_only',movement:'all'});
      assert(vm.canContinue);vm.advance();await tick();
      Object.assign(vm.answers,{odd_trial_cells:'orange_only',even_trial_cells:'blue_only'});
      if(!vm.isGame) {assert(!vm.canContinue);vm.answers.retrospective='not_considered';}
      assert(vm.canContinue);vm.advance();vm.advance();await tick();
    }
    assert.equal(screens,before+1,study+' '+condition+' '+step.id);
    vm.$destroy();await tick();
  }
  assert(validateSubmission(rows,plan),study+' '+condition+' validates');
  assert(!validateSubmission(rows.filter(r=>r.trial_type!=='questionnaire'),plan));
  if(study!=='initial') {
    assert(!validateSubmission(rows.filter(r=>r.trial_type!=='path_judgments'),plan));
    assert.equal(rows.filter(r=>r.trial_type==='path_judgments').length,3);
    assert.equal(rows.filter(r=>r.trial_type==='game_submission').length,8);
    assert.equal(rows.findLast(r=>r.trial_type==='game_round').total_score,7);
    const tampered=JSON.parse(JSON.stringify(rows));tampered.find(r=>r.trial_type==='help_use').help_cost=99;
    assert(!validateSubmission(tampered,plan));
  }
  // Previous navigation and revisits must not duplicate completion records.
  const welcome=plan[0],nav=plan[1];magpie.currentScreenIndex=1;
  let vm=await mount('InstructionPage',nav,magpie);vm.back();assert.equal(magpie.currentScreenIndex,0);vm.$destroy();
  vm=await mount('InstructionPage',welcome,magpie);vm.imageReady=true;await tick();vm.next();vm.$destroy();
  assert(rows.some(r=>r.trial_type==='instruction_page_revisit'));
  assert(validateSubmission(rows,plan));
  rows.push({undefined_field:undefined});const exported=normalizeRows(rows);
  assert(exported.every(r=>Object.keys(r).length===Object.keys(exported[0]).length));
  assert.equal(csvText(exported).split('\r\n').length,exported.length+1);
  assert.equal(normalizeRows([{a:0},{a:false}])[0].a,0);
  assert.equal(JSON.parse(rows.find(r=>r.trial_type==='path_example').explanation_original_json),'First line.\nSecond "quoted" line.');
  assert(rows.filter(r=>r.row_type==='phase_timing').every(r=>r.duration_ms>=0&&r.visible_duration_ms<=r.duration_ms+1));
  require('../src/App.vue');
  console.log('PASS '+study+' condition '+condition+': flow, scoring, help ledger, endpoint guidance, random orders, text, timing, export.');
}
(async()=>{for(const study of ['initial','full-feedback','full-communication'])for(const condition of ['1','2','3'])await run(condition,study);})().catch(e=>{console.error(e);process.exit(1);});
