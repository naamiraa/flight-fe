<template>
  <input
    :type="type"
    v-model="modelValue"
    :placeholder="placeholder"
    class="border rounded-lg p-2 w-full"
    @input="$emit('update:modelValue', modelValue)"
  />
</template>

<script setup lang="ts">
const props = defineProps({
  modelValue: String,
  placeholder: String,
  type: { type: String, default: 'text' },
})
const emits = defineEmits(['update:modelValue'])
</script>
