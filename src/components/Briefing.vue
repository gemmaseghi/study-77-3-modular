<template>
  <Screen
    ><h2>{{ content.title }}</h2>
    <p v-for="(p, i) in content.paragraphs" :key="i">{{ p }}</p>
    <button
      :disabled="!clockReady || finished"
      @click="finish({ trial_type: 'examples_briefing' })"
    >
      Next
    </button>
    <p v-if="saveError" role="alert">{{ saveError }}</p></Screen
  >
</template>
<script>
import stepMixin from '../stepMixin';
import { examplesBriefing } from '../content/settings';
export default {
  name: 'Briefing',
  mixins: [stepMixin],
  data() {
    return { content: examplesBriefing };
  }
};
</script>
