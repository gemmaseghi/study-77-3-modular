<template>
  <Screen>
    <h2>{{ step.page.title }}</h2>
    <div class="prose break-prose"><p v-for="(text, i) in step.page.paragraphs" :key="i">{{ text }}</p></div>
    <button :disabled="!clockReady || finished" @click="next">Next</button>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
export default {
  name: 'BreakScreen', mixins: [stepMixin],
  methods: { next() { this.finish({ trial_type: 'break_screen', break_title: this.step.page.title,
    break_text_json: JSON.stringify(this.step.page.paragraphs) }); } }
};
</script>
<style scoped>
.break-prose { font-size: 20px; line-height: 1.7; max-width: 760px; text-align: justify; }
</style>
