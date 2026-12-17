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
    <figure
      v-if="step.page.image"
      class="instruction-image-container"
      :style="step.page.imageWidth ? { width: step.page.imageWidth + 'px' } : {}"
    >
      <StimulusImage
        :src="step.page.image"
        :alt="step.page.imageAlt"
        @ready="imageReady = true"
      />

      <figcaption
        v-if="step.page.imageCaption"
        class="instruction-image-caption"
      >
        {{ step.page.imageCaption }}
      </figcaption>
    </figure>
    <div class="instruction-navigation">
      <button
        v-if="canGoBack"
        type="button"
        :disabled="!clockReady || finished"
        @click="back"
      >
        Previous
      </button>

      <button
        type="button"
        :disabled="!imageReady || !clockReady || finished"
        @click="next"
      >
        Next
      </button>
    </div>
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
    return {
      imageReady: !this.step.page.image
    };
  },

  computed: {
    timingPhase() {
      return this.imageReady
        ? 'instruction_reading'
        : 'instruction_loading';
    },

    canGoBack() {
      return this.step.index > 1;
    }
  },

  methods: {
    next() {
      if (
        !this.imageReady ||
        !this.clockReady ||
        this.finished
      ) {
        return;
      }

      const alreadyCompleted = this.$magpie
        .getAllData()
        .some(
          (row) =>
            row.trial_type === 'instruction_page' &&
            row.step_id === this.step.id
        );

      this.finish({
        trial_type: alreadyCompleted
          ? 'instruction_page_revisit'
          : 'instruction_page',

        instruction_page: this.step.page.id,

        instruction_text_json:
          JSON.stringify(this.step.page.paragraphs),

        instruction_image: this.step.page.image,

        navigation_direction: 'next'
      });
    },

    back() {
      if (
        !this.canGoBack ||
        !this.clockReady ||
        this.finished
      ) {
        return;
      }

      const target = this.$magpie.currentScreenIndex - 1;

      if (!Number.isInteger(target) || target < 0) {
        return;
      }

      try {
        this.record({
          trial_type: 'instruction_navigation',
          instruction_page: this.step.page.id,
          navigation_direction: 'back',
          target_screen_index: target,
          response_rt_ms: this.elapsed()
        });

        this.closeClock();
        this.finished = true;
      } catch (error) {
        this.saveError =
          'Your navigation could not be saved. Please try again.';
        return;
      }

      this.$magpie.nextScreen(target);
    }
  }
};
</script>
<style>
.instruction-prose {
  max-width: 760px;
  margin: 24px auto;
  text-align: justify;
  font-size: 20px;
  line-height: 1.75;
}

.instruction-prose .instruction-block {
  margin-bottom: 20px;
}

.instruction-prose p {
  margin: 0;
}

.instruction-prose .instruction-rules {
  margin-top: 36px;
}

.instruction-prose ul {
  margin: 16px 0 0 20px;
  padding-left: 32px;
  list-style-type: disc;
}

.instruction-prose li {
  margin-bottom: 14px;
  padding-left: 6px;
}

.instruction-prose strong {
  font-weight: 700;
}

.instruction-navigation {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 28px;
}

.instruction-image-container {
  width: 550px;
  max-width: 100%;
  margin: 24px auto;
}

.instruction-image-container img {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
}

.instruction-image-caption {
  margin-top: 12px;
  font-size: 20px;
  line-height: 1.5;
  text-align: center;
  color: #444;
}
</style>