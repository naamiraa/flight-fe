<script setup lang="ts">
interface Props {
  modelValue: number;
  max?: number;
  min?: number;
}

const props = withDefaults(defineProps<Props>(), {
  max: 10,
  min: 1
});

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

const increment = () => {
  if (props.modelValue < props.max) {
    emit('update:modelValue', props.modelValue + 1);
  }
};

const decrement = () => {
  if (props.modelValue > props.min) {
    emit('update:modelValue', props.modelValue - 1);
  }
};
</script>

<template>
  <div class="flex items-center gap-4">
    <button
      @click="decrement"
      :disabled="modelValue <= min"
      class="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center font-bold text-gray-700"
    >
      −
    </button>
    
    <div class="text-center min-w-[60px]">
      <p class="text-3xl font-bold text-gray-900">{{ modelValue }}</p>
      <p class="text-xs text-gray-500">passengers</p>
    </div>
    
    <button
      @click="increment"
      :disabled="modelValue >= max"
      class="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center font-bold text-gray-700"
    >
      +
    </button>
  </div>
  
  <p class="text-xs text-gray-500 mt-2 text-center">Maximum {{ max }} passengers per booking</p>
</template>