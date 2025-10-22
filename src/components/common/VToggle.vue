// src/components/common/VToggle.vue
<script setup lang="ts">
interface Props {
  modelValue: boolean;
  label?: string;
}

defineProps<Props>();
defineEmits<{
  'update:modelValue': [value: boolean];
}>();
</script>

<template>
  <label class="flex items-center gap-3 cursor-pointer">
    <div class="relative">
      <input
        type="checkbox"
        :checked="modelValue"
        @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
        class="sr-only peer"
      />
      <div class="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
    </div>
    <span v-if="label" class="text-sm font-medium text-gray-700">{{ label }}</span>
  </label>
</template>