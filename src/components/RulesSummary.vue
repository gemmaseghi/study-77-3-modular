<template>
  <Screen
    ><h2>Summarize the rules</h2>
    <label for="rules-summary">{{ prompt }}</label
    ><textarea
      id="rules-summary"
      v-model="summary"
      class="rules-summary"
      rows="12"
      required
    ></textarea
    ><button
      :disabled="!summary.trim() || !clockReady || finished"
      @click="next"
    >
      Next
    </button>
    <p v-if="saveError" role="alert">{{ saveError }}</p></Screen
  >
</template>
<script>
import stepMixin from '../stepMixin';
import { summaryPrompt } from '../content/settings';
export default {
  name: 'RulesSummary',
  mixins: [stepMixin],
  data() {
    return { summary: '', prompt: summaryPrompt };
  },
  methods: {
    next() {
      if (this.summary.trim())
        this.finish({
          trial_type: 'rules_summary',
          rule_summary: this.summary.trim(),
          summary_prompt: this.prompt
        });
    }
  }
};
</script>
