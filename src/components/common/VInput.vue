<script setup lang="ts">
interface Props {
  modelValue: string;
  placeholder?: string;
  type?: string;
  icon?: string;
}

defineProps<Props>();
defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <div class="relative">
    <div v-if="icon" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
      {{ icon }}
    </div>
    <input
      :type="type || 'text'"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      :placeholder="placeholder"
      :class="[
        'w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200',
        icon ? 'pl-10' : ''
      ]"
    />
  </div>
</template>