<script setup lang="ts">
interface OptionItem {
  label: string
  value: string | number
}

interface Props {
  modelValue: string | number
  options: (string | number | OptionItem)[]
  placeholder?: string
  icon?: string
}

defineProps<Props>()
defineEmits<{
  'update:modelValue': [value: string | number]
}>()
</script>


<template>
  <div class="relative">
    <div v-if="icon" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none z-10">
      {{ icon }}
    </div>
    <select
      :value="modelValue"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      :class="[
        'w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white appearance-none cursor-pointer',
        icon ? 'pl-10' : ''
      ]"
    >
      <option value="">{{ placeholder || 'Select option' }}</option>
      <option
        v-for="option in options"
        :key="typeof option === 'object' ? option.value : option"
        :value="typeof option === 'object' ? option.value : option"
      >
        {{ typeof option === 'object' ? option.label : option }}
      </option>

    </select>
    <div class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
      </svg>
    </div>
  </div>
</template>