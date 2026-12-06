<template>
  <select
    :id="id"
    :value="value"
    required
    @change="$emit('input', $event.target.value)"
  >
    <option disabled value="">Select an answer</option>
    <option v-for="o in options" :key="o.value" :value="o.value">
      {{ o.label }}
    </option>
  </select>
</template>
<script>
export default {
  name: 'AnswerSelect',
  props: {
    id: { type: String, required: true },
    value: { type: String, default: '' },
    options: { type: Array, required: true }
  }
};
</script>
