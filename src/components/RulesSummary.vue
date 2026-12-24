<template>
  <Screen>
    <h2>Summarize the rules</h2>

    <p class="task-prompt">
      <label for="rules-summary">{{ prompt }}</label>
    </p>
    
    <p class="typing-note">{{ typingPrompt }}</p>

    <textarea
      id="rules-summary"
      v-model="summary"
      class="rules-summary"
      rows="6"
      :disabled="finished"
      @paste.prevent
      @drop.prevent
      @beforeinput="preventInsertion"
    ></textarea>

    <button
      :disabled="!summary.trim() || !clockReady || finished"
      @click="next"
    >
      Next
    </button>

    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>

<script>
import stepMixin from '../stepMixin';
import { summaryPrompt, typingPrompt } from '../content/settings';

export default {
  name: 'RulesSummary',
  mixins: [stepMixin],

  data() {
    return {
      summary: '',
      prompt: this.step.prompt || summaryPrompt,
      typingPrompt
    };
  },

  methods: {
    preventInsertion(e) {
      if (['insertFromPaste', 'insertFromDrop'].includes(e.inputType)) {
        e.preventDefault();
      }
    },

    next() {
      if (this.summary.trim()) {
        this.finish({
          trial_type: 'rules_summary',
          summary_occasion: this.step.occasion || 'representation',
          rule_summary: this.summary.trim(),
          summary_prompt: this.prompt
        });
      }
    }
  }
};
</script>
<style scoped>
.task-prompt {
  font-size: 22px;
  line-height: 1.6;
  text-align: center;
  margin-bottom: 20px;
}
</style>