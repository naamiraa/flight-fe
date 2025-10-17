<template>
  <select
    v-model="modelValue"
    class="border rounded-lg p-2 w-full"
    @change="$emit('update:modelValue', modelValue)"
  >
    <option v-if="placeholder" disabled value="">{{ placeholder }}</option>
    <option v-for="option in options" :key="option" :value="option">
      {{ option }}
    </option>
  </select>
</template>

<script setup lang="ts">
const props = defineProps({
  modelValue: String,
  options: Array as () => string[],
  placeholder: String,
})
const emits = defineEmits(['update:modelValue'])
</script>
