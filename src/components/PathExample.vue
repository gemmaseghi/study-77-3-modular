<template>
  <Screen>

    <h2 class="trial-label">
      ROUND {{ step.round }}
    </h2>

    <p>
      Select a path connecting the green cell to the yellow cell.
    </p>

    <MazeGrid
      :image="step.trial.image"
      :maze="step.trial.maze"
      :path="path"
      :interactive="!finished"
      @select-cell="selectCell"
      @ready="imageReady = $event"
    />

    <div>

      <button :disabled="!path.length || finished" @click="reset">
        Reset path
      </button>
    </div>

    <p role="status">{{ notice }}</p>

    <p class="task-prompt">
      <label :for="step.id + '-explanation'">
        {{ explanationPrompt }}
      </label>
    </p>
    

    <p class="typing-note">{{ typingPrompt }}</p>

    <textarea
      :id="step.id + '-explanation'"
      v-model="explanation"
      rows="4"
      :disabled="finished"
      @paste.prevent
      @drop.prevent
      @beforeinput="preventInsertion"
    ></textarea>

    <button
      :disabled="!imageReady || !clockReady || finished"
      @click="next"
    >
      Next
    </button>

    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>

<script>
import stepMixin from '../stepMixin';
import MazeGrid from './MazeGrid.vue';
import { colourAt } from '../gameRules';
import {
  explanationPrompt,
  typingPrompt
} from '../content/settings';

export default {
  name: 'PathExample',
  components: { MazeGrid },
  mixins: [stepMixin],

  data() {
    return {
      path: [],
      explanation: '',
      imageReady: false,
      notice: '',
      actions: [],
      explanationPrompt,
      typingPrompt
    };
  },

  computed: {
    timingPhase() {
      return this.imageReady
        ? 'path_and_explanation'
        : 'image_loading';
    },

    canContinue() {
      return (
        this.imageReady &&
        this.path.length >= 2 &&
        !!this.explanation.trim()
      );
    }
  },

  methods: {
    preventInsertion(e) {
      if (['insertFromPaste', 'insertFromDrop'].includes(e.inputType)) {
        e.preventDefault();
      }
    },

    action(type, extra = {}) {
      this.actions.push({
        type,
        elapsed_ms: this.elapsed(),
        ...extra
      });
    },

    selectCell(cell) {
      if (!this.imageReady || !this.clockReady || this.finished) return;

      if (!this.path.length && colourAt(this.step.trial.maze, cell) !== 'green') {
        this.notice = 'Please start your path on the green cell.';
        this.action('click', { cell: cell.slice(), accepted: false, reason: 'start_not_green' });
        return;
      }
      const last = this.path[this.path.length - 1];
      if (last && colourAt(this.step.trial.maze, last) === 'yellow') {
        this.notice = 'Your path has reached yellow. Submit it, or reset to choose another path.';
        return;
      }

      const distance = last
        ? Math.max(
            Math.abs(last[0] - cell[0]),
            Math.abs(last[1] - cell[1])
          )
        : 1;

      // Accept all neighbouring cells, including diagonal neighbours.
      if (distance !== 1) {
        this.action('click', {
          cell,
          accepted: false
        });

        this.notice = 'Select a neighbouring cell, or reset your path.';
        return;
      }

      this.path.push(cell.slice());

      this.action('click', {
        cell: cell.slice(),
        accepted: true
      });

      this.notice = '';
    },

    reset() {
      if (this.path.length && !this.finished) {
        this.action('reset');
        this.path = [];
        this.notice = '';
      }
    },

    next() {
      if (!this.imageReady || !this.clockReady || this.finished) return;
      if (colourAt(this.step.trial.maze, this.path[0]) !== 'green') {
        this.notice = 'Please start your path on the green cell.';
        return;
      }
      if (colourAt(this.step.trial.maze, this.path[this.path.length - 1]) !== 'yellow') {
        this.notice = 'Please end your path on the yellow cell before submitting.';
        this.action('invalid_submission', { reason: 'end_not_yellow' });
        return;
      }
      if (!this.canContinue) {
        this.notice = 'Please explain why you selected this path before continuing.';
        return;
      }

      const colours = this.path.map(
        ([r, c]) => this.step.trial.maze[r][c]
      );

      this.finish({
        trial_type: 'path_example',
        stimulus_image: this.step.trial.image,
        coordinate_system: 'zero_based_row_column',
        maze_json: JSON.stringify(this.step.trial.maze),
        path_json: JSON.stringify(this.path),
        path_colours_json: JSON.stringify(colours),
        path_cell_count: this.path.length,
        path_actions_json: JSON.stringify(this.actions),
        explanation: this.explanation.trim(),
        explanation_prompt: this.explanationPrompt
      });
    }
  }
};
</script>
<style scoped>

.trial-label {
  display: table;
  margin: 20px auto 28px;
  padding: 10px 24px;
  border: 3px solid #333;
  border-radius: 6px;
  text-align: center;
}
.task-prompt {
  font-size: 22px;
  line-height: 1.6;
  text-align: justify;
  margin-bottom: 20px;
}
</style>
