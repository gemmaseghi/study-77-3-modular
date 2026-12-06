<template>
  <Screen>
    <h2>
      {{ step.example ? 'Example' : 'Round' }} {{ step.round }} of
      {{ step.total }}
    </h2>
    <StimulusImage
      :src="step.trial.image"
      :alt="step.trial.imageAlt"
      @ready="imageReady = true"
    />
    <form @submit.prevent="submit">
      <label :for="step.id + '-score'">{{ predictionPrompt }}</label>
      <input
        :id="step.id + '-score'"
        v-model="score"
        type="number"
        step="any"
        required
        :disabled="!imageReady || finished"
      />
      <template v-if="step.example">
        <label :for="step.id + '-explanation'">{{ explanationPrompt }}</label>
        <textarea
          :id="step.id + '-explanation'"
          v-model="explanation"
          rows="6"
          required
          :disabled="!imageReady || finished"
        ></textarea>
      </template>
      <button type="submit" :disabled="!canSubmit || !clockReady || finished">
        {{ step.feedback ? 'Check score' : 'Next' }}
      </button>
    </form>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
import StimulusImage from './StimulusImage.vue';
import { predictions } from '../runtime';
import { predictionPrompt, explanationPrompt } from '../content/settings';
export default {
  name: 'ScorePrediction',
  components: { StimulusImage },
  mixins: [stepMixin],
  data() {
    return {
      predictionPrompt,
      explanationPrompt,
      score: '',
      explanation: '',
      imageReady: false
    };
  },
  computed: {
    timingPhase() {
      return this.imageReady
        ? this.step.example
          ? 'example_prediction_and_explanation'
          : 'score_prediction'
        : 'image_loading';
    },
    canSubmit() {
      return (
        this.imageReady &&
        String(this.score).trim() !== '' &&
        Number.isFinite(Number(this.score)) &&
        (!this.step.example || !!this.explanation.trim())
      );
    }
  },
  methods: {
    submit() {
      if (!this.canSubmit || this.finished || !this.clockReady) return;
      const value = Number(this.score);
      const row = {
        trial_type: 'score_prediction',
        row_type: this.step.example ? 'example' : 'trial',
        predicted_score: value,
        explanation: this.step.example ? this.explanation.trim() : 'not_asked',
        feedback_scheduled: this.step.feedback,
        stimulus_image: this.step.trial.image,
        path_json: JSON.stringify(this.step.trial.path || []),
        colour_counts_json: JSON.stringify(this.step.trial.colourCounts || {}),
        safe_trial: this.step.example ? 'not_applicable' : this.step.trial.safe,
        critical_trial: this.step.example
          ? 'not_applicable'
          : this.step.trial.critical,
        configured_correct_score: Number.isFinite(this.step.trial.correctScore)
          ? this.step.trial.correctScore
          : 'not_configured'
      };
      // Save before advancing. Feedback reads this cache after the new screen mounts.
      predictions[this.step.trial.id] = value;
      if (!this.finish(row)) delete predictions[this.step.trial.id];
    }
  }
};
</script>
