<template>
  <Screen>
    <h2>Round {{ step.round }}: feedback</h2>
    <p>
      Your prediction: <strong>{{ prediction }}</strong>
    </p>
    <template v-if="configured">
      <p>
        The correct score is <strong>{{ step.trial.correctScore }}</strong
        >.
      </p>
      <p role="status">
        {{
          prediction === step.trial.correctScore
            ? 'Your prediction was correct.'
            : 'Your prediction was incorrect.'
        }}
      </p>
    </template>
    <p v-else class="draft-note">
      Preview: the correct score has not been configured for this trial.
    </p>
    <button :disabled="!clockReady || finished" @click="next">Next</button>
    <p v-if="saveError" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
import { predictions } from '../runtime';
export default {
  name: 'ScoreFeedback',
  mixins: [stepMixin],
  computed: {
    prediction() {
      return predictions[this.step.trial.id];
    },
    configured() {
      return Number.isFinite(this.step.trial.correctScore);
    }
  },
  methods: {
    next() {
      this.finish({
        trial_type: 'score_feedback',
        predicted_score: this.prediction,
        correct_score: this.configured
          ? this.step.trial.correctScore
          : 'not_configured',
        is_correct: this.configured
          ? this.prediction === this.step.trial.correctScore
          : 'not_scored',
        feedback_displayed: this.configured
      });
    }
  }
};
</script>
