<script setup lang="ts">
import VModal from '@/components/common/VModal.vue';
import VButton from '@/components/common/VButton.vue';
import type { Airplane } from '@/interfaces/airplane.interface';

interface Props {
  show: boolean;
  airplane: Airplane | null;
}

defineProps<Props>();

const emit = defineEmits<{
  close: [];
  'view-all': [];
  'register-another': [];
}>();
</script>

<template>
  <VModal :show="show" @close="emit('close')">
    <div class="text-center">
      <!-- Success Icon -->
      <div class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
        <div class="text-4xl">✅</div>
      </div>
      
      <!-- Title -->
      <h3 class="text-2xl font-bold text-gray-900 mb-2">
        Airplane Registered Successfully!
      </h3>
      
      <p class="text-gray-600 mb-6">
        Your new aircraft has been added to the fleet
      </p>
      
      <!-- Airplane Details -->
      <div v-if="airplane" class="bg-blue-50 rounded-xl p-5 space-y-3 text-left mb-6">
        <div class="flex justify-between items-center">
          <span class="text-sm font-medium text-gray-600">Registration Number</span>
          <span class="text-lg font-bold text-blue-600">{{ airplane.id }}</span>
        </div>
        
        <div class="border-t border-blue-200"></div>
        
        <div class="flex justify-between items-center">
          <span class="text-sm font-medium text-gray-600">Model</span>
          <span class="font-semibold text-gray-900">{{ airplane.model }}</span>
        </div>
        
        <div class="flex justify-between items-center">
          <span class="text-sm font-medium text-gray-600">Airline</span>
          <span class="font-semibold text-gray-900">{{ airplane.airlineName }}</span>
        </div>
        
        <div class="flex justify-between items-center">
          <span class="text-sm font-medium text-gray-600">Seat Capacity</span>
          <span class="font-semibold text-gray-900">{{ airplane.seatCapacity }}</span>
        </div>
        
        <div class="flex justify-between items-center">
          <span class="text-sm font-medium text-gray-600">Manufacture Year</span>
          <span class="font-semibold text-gray-900">{{ airplane.manufactureYear }}</span>
        </div>
      </div>
      
      <!-- Actions -->
      <div class="flex gap-3">
        <VButton
          variant="secondary"
          class="flex-1"
          icon="📋"
          @click="emit('view-all')"
        >
          View All Airplanes
        </VButton>
        
        <VButton
          variant="primary"
          class="flex-1"
          icon="➕"
          @click="emit('register-another')"
        >
          Register Another
        </VButton>
      </div>
    </div>
  </VModal>
</template>