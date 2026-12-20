<template>
  <Screen>
    <h2>{{ step.page.title }}</h2>
    <div class="prose break-prose">
      <div
        v-for="(text, i) in step.page.paragraphs"
        :key="i"
        class="break-block"
        v-html="text"
      ></div>
    </div>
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
.break-block {
  margin-bottom: 20px;
}

.break-prose ::v-deep ul {
  padding-left: 32px;
  margin: 0;
  list-style-type: disc;
}

.break-prose ::v-deep li {
  margin-bottom: 14px;
}
</style>
