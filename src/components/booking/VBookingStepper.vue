<script setup lang="ts">
interface Props {
  currentStep: number;
}

defineProps<Props>();

const steps = [
  { number: 1, title: 'Select Flight', subtitle: 'Choose your journey' },
  { number: 2, title: 'Passenger Details', subtitle: 'Add travelers' },
  { number: 3, title: 'Confirmation', subtitle: 'Review & confirm' }
];
</script>

<template>
  <div class="flex items-center justify-center">
    <div v-for="(step, index) in steps" :key="step.number" class="flex items-center">
      <!-- Step Circle -->
      <div class="flex flex-col items-center">
        <div
          :class="[
            'w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300',
            currentStep >= step.number
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-gray-200 text-gray-500'
          ]"
        >
          <span v-if="currentStep > step.number">✓</span>
          <span v-else>{{ step.number }}</span>
        </div>
        <div class="mt-2 text-center">
          <p :class="['text-sm font-semibold', currentStep >= step.number ? 'text-blue-600' : 'text-gray-500']">
            {{ step.title }}
          </p>
          <p class="text-xs text-gray-400">{{ step.subtitle }}</p>
        </div>
      </div>
      
      <!-- Connector Line -->
      <div
        v-if="index < steps.length - 1"
        :class="[
          'w-24 h-1 mx-4 transition-all duration-300',
          currentStep > step.number ? 'bg-blue-600' : 'bg-gray-200'
        ]"
      ></div>
    </div>
  </div>
</template>