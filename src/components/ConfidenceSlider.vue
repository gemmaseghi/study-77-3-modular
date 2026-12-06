<template>
  <Screen>
    <h2>
      <label :for="step.id">{{ question.prompt }}</label>
    </h2>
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
      <span v-for="n in [0, 25, 50, 75, 100]" :key="n">{{ n }}</span>
    </div>
    <div class="ticks">
      <span>{{ question.minimumLabel }}</span
      ><span>{{ question.maximumLabel }}</span>
    </div>
    <p>
      Selected value: <strong>{{ value }}</strong>
    </p>
    <p>You can keep this value or adjust it before continuing.</p>
    <button :disabled="!clockReady || finished" @click="next">Next</button>
    <p v-if="saveError" role="alert">{{ saveError }}</p>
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
      touched: false
    };
  },
  methods: {
    next() {
      this.finish({
        trial_type: 'confidence_response',
        confidence: this.value,
        confidence_occasion: this.step.occasion,
        confidence_prompt: this.question.prompt,
        slider_touched: this.touched,
        slider_initial_value: this.question.initialValue,
        confidence_rt_ms: this.elapsed()
      });
    }
  }
};
</script>
