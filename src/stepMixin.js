import { installLogging } from './runtime';
export default {
  props: { step: { type: Object, required: true } },
  data() {
    return { finished: false, saveError: '', clockReady: false };
  },
  computed: {
    timingPhase() {
      return this.step.kind;
    }
  },
  mounted() {
    installLogging(this.$magpie);
    this._clockGeneration = 0;
    this._visibility = () => {
      this.accountTime();
      this.record({
        trial_type: 'instrumentation',
        row_type: 'event',
        event: 'visibility_change',
        visibility: document.visibilityState,
        phase: this.timingPhase
      });
    };
    document.addEventListener('visibilitychange', this._visibility);
    this.$watch(
      'timingPhase',
      () => {
        this.closeClock();
        this.startClock();
      },
      { sync: true }
    );
    this.startClock();
  },
  beforeDestroy() {
    document.removeEventListener('visibilitychange', this._visibility);
    this.closeClock();
  },
  methods: {
    context() {
      return {
        step_id: this.step.id,
        step_index: this.step.index,
        component: this.$options.name,
        trial_id: this.step.trial ? this.step.trial.id : 'not_applicable',
        round_number: this.step.round || 'not_applicable'
      };
    },
    record(row) {
      this.$magpie.addTrialData({ ...this.context(), ...row });
    },
    startClock() {
      this.clockReady = false;
      const generation = ++this._clockGeneration;
      this.$nextTick(() => {
        if (
          this._isDestroyed ||
          this.finished ||
          generation !== this._clockGeneration
        )
          return;
        const now = performance.now();
        this._phaseClock = {
          phase: this.timingPhase,
          start: now,
          epoch: Date.now(),
          last: now,
          visible: 0,
          wasVisible: !document.hidden
        };
        this.clockReady = true;
        this.record({
          trial_type: 'instrumentation',
          row_type: 'event',
          event: 'phase_started',
          phase: this.timingPhase
        });
      });
    },
    accountTime() {
      const c = this._phaseClock;
      if (!c) return;
      const now = performance.now();
      if (c.wasVisible) c.visible += now - c.last;
      c.last = now;
      c.wasVisible = !document.hidden;
    },
    elapsed() {
      return this._phaseClock
        ? performance.now() - this._phaseClock.start
        : null;
    },
    closeClock() {
      ++this._clockGeneration;
      this.clockReady = false;
      const c = this._phaseClock;
      if (!c) return;
      this.accountTime();
      this.record({
        trial_type: 'instrumentation',
        row_type: 'phase_timing',
        phase: c.phase,
        phase_started_at_ms: c.epoch,
        phase_ended_at_ms: Date.now(),
        duration_ms: c.last - c.start,
        visible_duration_ms: c.visible
      });
      this._phaseClock = null;
    },
    finish(row) {
      if (this.finished || !this.clockReady) return false;
      try {
        this.record({ response_rt_ms: this.elapsed(), ...row });
        this.closeClock();
        this.finished = true;
      } catch (e) {
        this.saveError = 'Your response could not be saved. Please try again.';
        return false;
      }
      this.$magpie.nextScreen();
      return true;
    }
  }
};
