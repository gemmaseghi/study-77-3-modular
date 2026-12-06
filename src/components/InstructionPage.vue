<template>
  <Screen>
    <h2>{{ step.page.title }}</h2>
    <div class="prose instruction-prose">
      <div
        v-for="(paragraph, i) in step.page.paragraphs"
        :key="i"
        class="instruction-block"
        v-html="paragraph"
      ></div>
    </div>
    <StimulusImage
      v-if="step.page.image"
      :src="step.page.image"
      :alt="step.page.imageAlt"
      @ready="imageReady = true"
    />
    <button :disabled="!imageReady || !clockReady || finished" @click="next">
      Next
    </button>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
import StimulusImage from './StimulusImage.vue';
export default {
  name: 'InstructionPage',
  components: { StimulusImage },
  mixins: [stepMixin],
  data() {
    return { imageReady: !this.step.page.image };
  },
  computed: {
    timingPhase() {
      return this.imageReady ? 'instruction_reading' : 'instruction_loading';
    }
  },
  methods: {
    next() {
      if (this.imageReady)
        this.finish({
          trial_type: 'instruction_page',
          instruction_page: this.step.page.id,
          instruction_text_json: JSON.stringify(this.step.page.paragraphs),
          instruction_image: this.step.page.image
        });
    }
  }
};
</script>
<style>
.instruction-prose {
  max-width: 760px;
  margin: 24px auto;
  text-align: center;
  font-size: 18px;
  line-height: 1.65;
}

.instruction-prose .instruction-block {
  margin-bottom: 18px;
}

.instruction-prose p {
  margin: 0;
}

.instruction-prose ul {
  margin: 8px 0;
  padding-left: 30px;
}

.instruction-prose li {
  margin-bottom: 8px;
}

.instruction-prose strong {
  font-weight: 700;
}
</style>