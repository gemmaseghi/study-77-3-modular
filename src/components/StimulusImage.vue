<template>
  <div class="stimulus">
    <img :src="shownSrc" :alt="alt" @load="loaded" @error="failed" />
    <p v-if="error && !preview" class="error" role="alert">
      The image could not be loaded. Please contact the researcher.
    </p>
    <p v-if="fallback && preview" class="draft-note">
      Preview placeholder: {{ src || 'no image configured' }}
    </p>
  </div>
</template>
<script>
import { session } from '../config/sessionConfig';
export default {
  name: 'StimulusImage',
  props: {
    src: { type: String, default: '' },
    alt: { type: String, default: 'Marked path' }
  },
  data() {
    return { preview: session.preview, fallback: !this.src, error: false };
  },
  computed: {
    shownSrc() {
      return this.fallback && this.preview
        ? 'images/placeholder.svg'
        : this.src;
    }
  },
  methods: {
    loaded() {
      if (!this.error || this.preview)
        this.$emit('ready', { placeholder: this.fallback });
    },
    failed() {
      this.error = true;
      if (this.preview && !this.fallback) this.fallback = true;
      else this.$emit('failed');
    }
  }
};
</script>
