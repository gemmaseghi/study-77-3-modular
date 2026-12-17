<template>
  <Screen>

    <div
      class="comparison-instructions"
      v-html="prompt"
    ></div>

    <h2 class="trial-label">
      ROUND {{ step.round }}
    </h2>

    <div class="path-options">
      <section
        v-for="(item, index) in step.paths"
        :key="item.id"
      >
        <h3>Path {{ index + 1 }}</h3>

        <MazeGrid
          :image="step.grid.image"
          :maze="step.grid.maze"
          :path="item.cells"
          :alt="'Example path ' + (index + 1)"
          @ready="$set(loaded, item.id, $event)"
        />

        <label :for="item.id">
          How many points would this path earn in this round?
        </label>

        <AnswerSelect
          :id="item.id"
          v-model="answers[item.id]"
          :options="item.options"
        />
      </section>
    </div>

    <button
      :disabled="!canContinue || !clockReady || finished"
      @click="next"
    >
      Next
    </button>

    <p v-if="saveError" class="error" role="alert">
      {{ saveError }}
    </p>
  </Screen>
</template>

<script>
import stepMixin from '../stepMixin.js';
import MazeGrid from './MazeGrid.vue';
import AnswerSelect from './AnswerSelect.vue';


import {
  comparisonPrompt
} from '../content/settings.js';

export default {
  name: 'PathJudgments',

  components: {
    MazeGrid,
    AnswerSelect
  },

  mixins: [stepMixin],

  data() {
    return {
      prompt: comparisonPrompt,

      loaded: Object.fromEntries(
        this.step.paths.map((path) => [path.id, false])
      ),

      answers: Object.fromEntries(
        this.step.paths.map((path) => [path.id, ''])
      )
    };
  },

  computed: {
    imagesReady() {
      return this.step.paths.every(
        (path) => this.loaded[path.id]
      );
    },

    timingPhase() {
      return this.imagesReady
        ? 'path_judgments'
        : 'image_loading';
    },

    canContinue() {
      return (
        this.imagesReady &&
        this.step.paths.every((path) =>
          path.options.some(
            (option) =>
              option.value === this.answers[path.id]
          )
        )
      );
    }
  },

  methods: {
    next() {
      if (!this.canContinue || !this.clockReady || this.finished) return;

      const positions = [
        'left',
        'right'
      ];

      const results = this.step.paths.map(
        (path, index) => ({
          id: path.id,
          position: positions[index],
          cells: path.cells,
          option_order: path.options.map(option => option.value),
          options: path.options,

          colours: path.cells.map(
            ([row, column]) =>
              this.step.grid.maze[row][column]
          ),

          answer: this.answers[path.id],

          answer_label: path.options.find(
            (option) =>
              option.value === this.answers[path.id]
          ).label
        })
      );

      const columns = {};

      results.forEach((result) => {
        columns[result.id + '_answer'] =
          result.answer;

        columns[result.id + '_position'] =
          result.position;
        columns[result.id + '_option_order_json'] = JSON.stringify(result.option_order);
      });

      this.finish({
        trial_type: 'path_judgments',
        grid_id: this.step.grid.id,

        stimulus_image:
          this.step.grid.image,

        maze_json:
          JSON.stringify(this.step.grid.maze),

        path_display_order_json: JSON.stringify(
          this.step.paths.map((path) => path.id)
        ),

        path_judgments_json:
          JSON.stringify(results),

        judgment_prompt:
          this.prompt,

        ...columns
      });
    }
  }
};
</script>

<style scoped>
.path-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.path-options section {
  min-width: 0;
  padding-bottom: 20px;
}

.path-options select {
  width: 100%;
}

.comparison-instructions {
  max-width: 820px;
  margin: 24px auto 35px;
  font-size: 20px;
  line-height: 1.7;
  text-align: justify;
}

.trial-label {
  display: table;
  margin: 20px auto 28px;
  padding: 10px 24px;
  border: 3px solid #333;
  border-radius: 6px;
  text-align: center;
}
@media (max-width: 600px) {
  .path-options { grid-template-columns: 1fr; }
}
</style>