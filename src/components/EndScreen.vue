<template>
  <Screen v-if="preview"
    ><h2>Preview complete</h2>
    <p>No results have been sent to the server.</p>
    <p>{{ count }} result rows are available for inspection.</p>
    <button @click="exportJson">Download JSON</button
    ><button @click="exportCsv">Download CSV</button
    ><a href="versions.html">Return to version links</a></Screen
  >
  <SubmitResultsScreen v-else />
</template>
<script>
import { session } from '../config/sessionConfig';
import { csvText, download } from '../runtime';
export default {
  name: 'EndScreen',
  data() {
    return { preview: session.preview, count: 0 };
  },
  mounted() {
    this.count = this.$magpie.getAllData().length;
  },
  methods: {
    exportJson() {
      download(
        session.versionId + '.json',
        JSON.stringify(this.$magpie.getAllData(), null, 2),
        'application/json'
      );
    },
    exportCsv() {
      download(
        session.versionId + '.csv',
        '\uFEFF' + csvText(this.$magpie.getAllData()),
        'text/csv;charset=utf-8'
      );
    }
  }
};
</script>
