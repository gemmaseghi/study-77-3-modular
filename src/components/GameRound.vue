<template>
  <Screen>
    <h2 class="trial-label">ROUND {{ step.round }} of {{ step.total }}</h2>
    <p class="score" aria-live="polite">Total score: <strong>{{ balance.score }}</strong> points</p>

    <template v-if="stage === 'rules'">
      <h3>Rules summary</h3>
      <div class="instruction-prose"><div v-for="(text, i) in step.rulesSummary" :key="i" v-html="text"></div></div>
      <button :disabled="!clockReady || finished" @click="closeHelp">Return to your path</button>
    </template>
    <template v-else>
      <p v-if="stage === 'select'">Select a path from green to yellow, then submit it.</p>
      <p v-if="stage === 'test'">Path test: select a path to see the points it would earn. Your main path is saved.</p>
      <div class="game-layout">
        <button class="help-box" :disabled="!canUseHelp" @click="startTest">
          <strong>Test a path</strong><span>{{ testCost === 0 ? 'Free token available' : 'Costs 0.5 points' }}</span>
        </button>
        <MazeGrid :image="step.trial.image" :maze="step.trial.maze" :path="displayPath"
          :interactive="editable" @select-cell="selectCell" @ready="imageReady = $event" />
        <button class="help-box" :disabled="!canUseHelp" @click="openRules">
          <strong>Reread the rules</strong><span>{{ rulesCost === 0 ? 'Free token available' : 'Costs 0.5 points' }}</span>
        </button>
      </div>
      <p v-if="notice" class="error" role="alert">{{ notice }}</p>
      <div v-if="editable" class="round-actions">
        <button :disabled="!displayPath.length || !clockReady" @click="reset">Reset path</button>
        <button v-if="stage === 'select'" :disabled="!imageReady || !clockReady || finished" @click="submit">Submit path</button>
        <template v-else>
          <button :disabled="!imageReady || !clockReady" @click="testPath">Test this path ({{ testCost === 0 ? 'free' : '−0.5 points' }})</button>
          <button :disabled="!clockReady" @click="cancelTest">Cancel test</button>
        </template>
      </div>
      <div v-if="stage === 'test_feedback'" class="feedback" role="status">
        <h3>This path would earn {{ testResult.points }} {{ testResult.points === 1 ? 'point' : 'points' }}.</h3>
        <p>These points have not been added to your score. {{ lastHelpCost === 0 ? 'Your free test token was used.' : 'The test cost 0.5 points.' }}</p>
        <button :disabled="!clockReady" @click="closeHelp">Return to your path</button>
      </div>
      <div v-if="stage === 'feedback'" class="feedback" role="status">
        <h3>{{ submission.correct ? 'Correct!' : 'Incorrect!' }} You earned {{ submission.points }} {{ submission.points === 1 ? 'point' : 'points' }}.</h3>
        <button :disabled="!clockReady || finished" @click="next">Next</button>
      </div>
    </template>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
import MazeGrid from './MazeGrid.vue';
import { colourAt, adjacent, evaluatePath, gameRules } from '../gameRules';
import { ledger } from '../gameLedger';
export default {
  name: 'GameRound', components: { MazeGrid }, mixins: [stepMixin],
  data() {
    return { stage: 'select', imageReady: false, path: [], testSelection: [], notice: '',
      testResult: null, submission: null, lastHelpCost: 0,
      balance: { score: 0, testUses: 0, rulesUses: 0 }, actions: [] };
  },
  computed: {
    timingPhase() { return this.imageReady ? 'game_' + this.stage : 'image_loading'; },
    displayPath() { return ['test', 'test_feedback'].includes(this.stage) ? this.testSelection : this.path; },
    editable() { return ['select', 'test'].includes(this.stage) && !this.finished; },
    canUseHelp() { return this.stage === 'select' && this.imageReady && this.clockReady && !this.finished; },
    testCost() { return this.balance.testUses === 0 ? 0 : gameRules.helpCost; },
    rulesCost() { return this.balance.rulesUses === 0 ? 0 : gameRules.helpCost; }
  },
  mounted() { this.refreshBalance(); this.roundStarted = performance.now(); },
  methods: {
    refreshBalance() { this.balance = ledger(this.$magpie.getAllData()); },
    event(event, extra = {}) {
      const action = { event, mode: this.stage, round_elapsed_ms: performance.now() - this.roundStarted, ...extra };
      this.actions.push(action);
      this.record({ trial_type: 'game_action', ...action });
    },
    selectCell(cell) {
      if (!this.editable || !this.imageReady || !this.clockReady) return;
      const path = this.displayPath; const last = path[path.length - 1];
      let reason = '';
      if (!path.length && colourAt(this.step.trial.maze, cell) !== 'green') reason = 'Please start your path on the green cell.';
      else if (last && colourAt(this.step.trial.maze, last) === 'yellow') reason = 'Your path has reached yellow. Submit it, or reset to choose another path.';
      else if (last && !adjacent(last, cell)) reason = 'Select a neighbouring cell, or reset your path.';
      this.event('cell_click', { cell_json: JSON.stringify(cell), accepted: !reason, rejection: reason });
      this.notice = reason;
      if (!reason) path.push(cell.slice());
    },
    reset() {
      if (!this.editable || !this.clockReady) return;
      this.event('reset', { path_before_reset_json: JSON.stringify(this.displayPath) });
      if (this.stage === 'test') this.testSelection = []; else this.path = [];
      this.notice = '';
    },
    endpointsValid(path) {
      if (colourAt(this.step.trial.maze, path[0]) !== 'green') this.notice = 'Please start your path on the green cell.';
      else if (colourAt(this.step.trial.maze, path[path.length - 1]) !== 'yellow') this.notice = 'Please end your path on the yellow cell before submitting.';
      else { this.notice = ''; return true; }
      this.event('invalid_submission', { message: this.notice });
      return false;
    },
    startTest() {
      if (!this.canUseHelp) return;
      this.testSelection = this.path.map(cell => cell.slice());
      this.event('test_opened', { main_path_json: JSON.stringify(this.path) });
      this.notice = ''; this.stage = 'test';
    },
    cancelTest() {
      if (this.stage !== 'test' || !this.clockReady) return;
      this.event('test_cancelled', { tested_path_json: JSON.stringify(this.testSelection) });
      this.notice = ''; this.stage = 'select';
    },
    chargeHelp(type, extra = {}) {
      const cost = type === 'test' ? this.testCost : this.rulesCost;
      const uses = type === 'test' ? this.balance.testUses : this.balance.rulesUses;
      this.record({ trial_type: 'help_use', help_type: type, help_cost: cost,
        free_token_used: cost === 0, use_number: uses + 1,
        score_before: this.balance.score, score_after: this.balance.score - cost,
        round_elapsed_ms: performance.now() - this.roundStarted, ...extra });
      this.lastHelpCost = cost; this.refreshBalance();
    },
    testPath() {
      if (this.stage !== 'test' || !this.clockReady || !this.imageReady || !this.endpointsValid(this.testSelection)) return;
      const result = evaluatePath(this.step.trial.maze, this.testSelection, this.step.round);
      try {
        this.chargeHelp('test', { tested_path_json: JSON.stringify(this.testSelection),
          tested_colours_json: JSON.stringify(result.colours), test_points: result.points,
          test_correct: result.correct, failure_reasons_json: JSON.stringify(result.reasons),
          maze_json: JSON.stringify(this.step.trial.maze), stimulus_image: this.step.trial.image });
        this.testResult = result; this.stage = 'test_feedback'; this.saveError = '';
      } catch (e) { this.saveError = 'Your test could not be saved. Please try again.'; }
    },
    openRules() {
      if (!this.canUseHelp) return;
      try {
        this.chargeHelp('rules', { rules_text_json: JSON.stringify(this.step.rulesSummary) });
        this.notice = ''; this.stage = 'rules'; this.saveError = '';
      } catch (e) { this.saveError = 'Your help use could not be saved. Please try again.'; }
    },
    closeHelp() {
      if (!['rules', 'test_feedback'].includes(this.stage) || !this.clockReady) return;
      this.event('help_closed'); this.notice = ''; this.stage = 'select';
    },
    submit() {
      if (this.stage !== 'select' || !this.clockReady || !this.imageReady || this.finished || !this.endpointsValid(this.path)) return;
      const result = evaluatePath(this.step.trial.maze, this.path, this.step.round);
      try {
        this.record({ trial_type: 'game_submission', stimulus_image: this.step.trial.image,
          maze_json: JSON.stringify(this.step.trial.maze), path_json: JSON.stringify(this.path),
          path_colours_json: JSON.stringify(result.colours), is_correct: result.correct,
          points_earned: result.points, allowed_colour: result.allowedColour,
          failure_reasons_json: JSON.stringify(result.reasons),
          score_before: this.balance.score, score_after: this.balance.score + result.points,
          response_rt_ms: this.elapsed(), round_elapsed_ms: performance.now() - this.roundStarted,
          path_actions_json: JSON.stringify(this.actions) });
        this.submission = result; this.refreshBalance(); this.stage = 'feedback'; this.saveError = '';
      } catch (e) { this.saveError = 'Your path could not be saved. Please try again.'; }
    },
    next() {
      if (this.stage !== 'feedback') return;
      this.finish({ trial_type: 'game_round', is_correct: this.submission.correct,
        points_earned: this.submission.points, total_score: this.balance.score,
        feedback_rt_ms: this.elapsed(), total_round_rt_ms: performance.now() - this.roundStarted });
    }
  }
};
</script>
<style scoped>
.trial-label { display: table; margin: 20px auto; padding: 10px 24px; border: 3px solid #333; border-radius: 6px; }
.score { font-size: 20px; }
.game-layout { display: grid; grid-template-columns: minmax(130px, 1fr) minmax(240px, 430px) minmax(130px, 1fr); gap: 20px; align-items: center; }
.help-box { width: 100%; margin: 0; padding: 22px 12px !important; border: 2px solid #31638a; background: #edf5fb; color: #173a53; border-radius: 8px; line-height: 1.6; }
.help-box strong, .help-box span { display: block; }
.help-box span { margin-top: 12px; font-size: 14px; }
.help-box:hover:enabled { background: #dcebf7; }
.round-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 16px; }
.round-actions button { margin: 12px 0; }
.feedback { padding: 20px; background: #f0f4f7; border-radius: 8px; }
@media (max-width: 700px) {
  .game-layout { grid-template-columns: 1fr 1fr; gap: 12px; }
  .game-layout .maze-frame { grid-column: 1 / -1; grid-row: 1; }
}
</style>
