<template>
  <Screen>
    <h2>
      <label :for="step.id">
        {{ question.prompt }}
      </label>
    </h2>

    <p v-if="previousValue !== null">
      The slider starts at your earlier rating of
      <strong>{{ previousValue }} out of 100</strong>.
      You can keep this value or change it to reflect
      your current confidence.
    </p>

    <input
      :id="step.id"
      v-model.number="value"
      type="range"
      min="0"
      max="100"
      step="1"
      :aria-valuetext="value + ' out of 100'"
      @input="touched = true"
    />

    <div class="ticks" aria-hidden="true">
      <span
        v-for="number in [0, 25, 50, 75, 100]"
        :key="number"
      >
        {{ number }}
      </span>
    </div>

    <div class="ticks">
      <span>{{ question.minimumLabel }}</span>
      <span>{{ question.maximumLabel }}</span>
    </div>

    <p>
      Selected value: <strong>{{ value }}</strong>
    </p>

    <p v-if="previousValue === null">
      You can keep this value or adjust it before continuing.
    </p>

    <button
      :disabled="!clockReady || finished"
      @click="next"
    >
      Next
    </button>

    <p v-if="saveError" role="alert">
      {{ saveError }}
    </p>
  </Screen>
</template>

<script>
import stepMixin from '../stepMixin';
import { confidence } from '../content/settings';

export default {
  name: 'ConfidenceSlider',

  mixins: [stepMixin],

  data() {
    return {
      question: confidence,
      value: confidence.initialValue,
      initialValue: confidence.initialValue,
      previousValue: null,
      touched: false
    };
  },

  mounted() {
    if (
      ![
        'before_questionnaire',
        'after_rules_summary',
        'after_round'
      ].includes(this.step.occasion)
    ) {
      return;
    }

    const previous = this.$magpie.getAllData().filter(row => row.trial_type === 'confidence_response');
    const earlier = this.step.occasion === 'before_questionnaire'
      ? previous.find(row => row.confidence_occasion === 'after_instructions')
      : previous[previous.length - 1];

    if (
      earlier &&
      typeof earlier.confidence === 'number' &&
      Number.isFinite(earlier.confidence) &&
      earlier.confidence >= 0 &&
      earlier.confidence <= 100
    ) {
      this.previousValue = earlier.confidence;
      this.initialValue = earlier.confidence;
      this.value = earlier.confidence;
    }
  },

  methods: {
    next() {
      this.finish({
        trial_type: 'confidence_response',

        confidence: this.value,
        confidence_occasion: this.step.occasion,
        confidence_prompt: this.question.prompt,

        slider_touched: this.touched,
        slider_initial_value: this.initialValue,

        slider_initial_source:
          this.previousValue !== null
            ? 'previous_response'
            : 'default',

        previous_confidence:
          this.previousValue !== null
            ? this.previousValue
            : 'not_applicable',

        confidence_rt_ms: this.elapsed()
      });
    }
  }
};
</script>