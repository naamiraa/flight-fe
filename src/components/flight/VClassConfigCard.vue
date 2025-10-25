// src/components/flight/VClassConfigCard.vue
<script setup lang="ts">
import VSelect from '@/components/common/VSelect.vue';
import VInput from '@/components/common/VInput.vue';
import type { ClassFlightCreate } from '@/interfaces/classflight.interface';

interface Props {
  classData: ClassFlightCreate;
  classNumber: number;
  canDelete: boolean;
}

defineProps<Props>();

const emit = defineEmits<{
  'update:classType': [value: string];
  'update:seatCapacity': [value: number];
  'update:price': [value: number];
  delete: [];
}>();
</script>

<template>
  <div class="bg-gray-50 border-2 border-gray-200 rounded-xl p-5">
    <div class="flex items-center justify-between mb-4">
      <h4 class="font-bold text-gray-900">Class {{ classNumber }}</h4>
          <button
            type="button"
            v-if="canDelete"
            @click="emit('delete')"
            class="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
            title="Delete Class"
          >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
          </button>
    </div>

    <div class="space-y-4">
      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-2">
          Class Type <span class="text-red-500">*</span>
        </label>
        <VSelect
        :model-value="classData.classType"
        @update:model-value="emit('update:classType', $event as string)"
        :options="['Economy', 'Business', 'First']"
        placeholder="Select class type"
        icon="💺"
        />

      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-2">
          Seat Capacity <span class="text-red-500">*</span>
        </label>
        <VInput
          :model-value="classData.seatCapacity.toString()"
          @update:model-value="emit('update:seatCapacity', Number($event))"
          type="number"
          placeholder="e.g., 150"
          icon="🪑"
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-2">
          Price (IDR) <span class="text-red-500">*</span>
        </label>
        <VInput
          :model-value="classData.price.toString()"
          @update:model-value="emit('update:price', Number($event))"
          type="number"
          placeholder="e.g., 500000"
          icon="💰"
        />
      </div>

      <!-- Summary -->
      <div class="bg-white rounded-lg p-4 border border-gray-200">
        <div class="grid grid-cols-3 gap-3 text-sm">
          <div>
            <p class="text-gray-500 text-xs mb-1">Type</p>
            <p class="font-bold text-gray-900">{{ classData.classType || '-' }}</p>
          </div>
          <div>
            <p class="text-gray-500 text-xs mb-1">Capacity</p>
            <p class="font-bold text-gray-900">{{ classData.seatCapacity || 0 }} seats</p>
          </div>
          <div>
            <p class="text-gray-500 text-xs mb-1">Price</p>
            <p class="font-bold text-blue-600">Rp {{ classData.price?.toLocaleString('id-ID') || 0 }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>