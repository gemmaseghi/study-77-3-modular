<template>
  <div class="maze-frame">
    <img
      :src="image"
      :alt="alt"
      draggable="false"
      @load="loaded"
      @error="failed"
    />

    <div v-if="ready" class="maze-overlay" :style="layout">
      <component
        :is="interactive ? 'button' : 'div'"
        v-for="cell in cells"
        :key="cell.key"
        class="maze-cell"
        :type="interactive ? 'button' : null"
        :aria-label="interactive ? cell.label : null"
        :aria-pressed="interactive ? selected(cell) : null"
        @click="choose(cell)"
      >
        <span
          v-if="selected(cell)"
          class="maze-cross"
          aria-hidden="true"
        ></span>
      </component>
    </div>

    <p v-if="error" class="error" role="alert">
      Could not load the grid: {{ image }}
    </p>
  </div>
</template>

<script>
export default {
  name: 'MazeGrid',

  props: {
    image: {
      type: String,
      required: true
    },
    maze: {
      type: Array,
      required: true
    },
    path: {
      type: Array,
      default: () => []
    },
    interactive: {
      type: Boolean,
      default: false
    },
    alt: {
      type: String,
      default: 'Game grid'
    }
  },

  data() {
    return {
      ready: false,
      error: false
    };
  },

  computed: {
    layout() {
      return {
        gridTemplateColumns: `repeat(${this.maze[0].length}, 1fr)`,
        gridTemplateRows: `repeat(${this.maze.length}, 1fr)`
      };
    },

    cells() {
      return this.maze.flatMap((row, r) =>
        row.map((colour, c) => ({
          r,
          c,
          key: r + '_' + c,
          label: `Row ${r + 1}, column ${c + 1}, ${colour}`
        }))
      );
    }
  },

  watch: {
    image() {
      this.ready = false;
      this.error = false;
      this.$emit('ready', false);
    }
  },

  methods: {
    selected(cell) {
      return this.path.some(
        ([r, c]) => r === cell.r && c === cell.c
      );
    },

    choose(cell) {
      if (this.interactive) {
        this.$emit('select-cell', [cell.r, cell.c]);
      }
    },

    loaded() {
      this.ready = true;
      this.error = false;
      this.$emit('ready', true);
    },

    failed() {
      this.ready = false;
      this.error = true;
      this.$emit('ready', false);
    }
  }
};
</script>

<style scoped>
.maze-frame {
  position: relative;
  width: 100%;
  max-width: 430px;
  margin: 20px auto;
}

.maze-frame img {
  display: block;
  width: 100%;
  height: auto;
}

.maze-overlay {
  position: absolute;
  inset: 0;
  display: grid;
}

.maze-cell {
  position: relative;
  min-width: 0;
  padding: 0 !important;
  margin: 0;
  border: 0;
  border-radius: 0;
  background: transparent !important;
  box-shadow: none;
}

button.maze-cell {
  cursor: pointer;
}

.maze-cell:focus-visible {
  outline: 3px solid #222;
  outline-offset: -4px;
}

.maze-cross {
  position: absolute;
  inset: 25%;
  pointer-events: none;
}

.maze-cross::before,
.maze-cross::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 130%;
  height: 12%;
  background: black;
}

.maze-cross::before {
  transform: translate(-50%, -50%) rotate(45deg);
}

.maze-cross::after {
  transform: translate(-50%, -50%) rotate(-45deg);
}
</style>