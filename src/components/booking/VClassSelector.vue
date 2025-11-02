// src/components/booking/VClassSelector.vue
<script setup lang="ts">
import type { ClassFlightDetail } from '@/interfaces/classflight.interface';

interface Props {
  classes: ClassFlightDetail[];
  selectedClassId: number | null;
}

defineProps<Props>();

const emit = defineEmits<{
  'select': [classId: number];
}>();
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
    <button
      v-for="cls in classes"
      :key="cls.id"
      @click="emit('select', cls.id)"
      :class="[
        'p-5 rounded-xl border-2 transition-all duration-300 text-left',
        selectedClassId === cls.id
          ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
          : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
      ]"
    >
      <div class="flex items-start justify-between mb-3">
        <div>
          <h3 class="text-xl font-bold text-gray-900">{{ cls.classType }}</h3>
          <p class="text-sm text-gray-600">{{ cls.availableSeats }} seats available</p>
        </div>
        <div
          v-if="selectedClassId === cls.id"
          class="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs"
        >
          ✓
        </div>
      </div>
      
      <div class="border-t border-gray-200 pt-3">
        <p class="text-2xl font-bold text-blue-600">
          Rp {{ cls.price.toLocaleString('id-ID') }}
        </p>
        <p class="text-xs text-gray-500">per person</p>
      </div>
    </button>
  </div>
</template>