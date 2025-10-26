// src/components/flight/VCancelFlightModal.vue
<script setup lang="ts">
import VModal from '@/components/common/VModal.vue';
import VButton from '@/components/common/VButton.vue';
import type { Flight } from '@/interfaces/flight.interface';

interface Props {
  show: boolean;
  flight: Flight | null;
  loading?: boolean;
}

defineProps<Props>();

const emit = defineEmits<{
  close: [];
  confirm: [];
}>();

const formatDateTime = (datetime: string) => {
  const date = new Date(datetime);
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
</script>

<template>
  <Transition name="modal">
    <div
      v-if="show && flight"
      class="fixed inset-0 z-50 overflow-y-auto"
      @click.self="emit('close')"
    >
      <!-- Backdrop with blur -->
      <div class="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"></div>
      
      <!-- Modal -->
      <div class="flex min-h-screen items-center justify-center p-4">
        <div
          class="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full transform transition-all"
          @click.stop
        >
          <!-- Header -->
          <div class="px-6 py-5 border-b border-gray-200">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-2xl">
                ⚠️
              </div>
              <h3 class="text-xl font-bold text-gray-900">Confirm Flight Cancellation</h3>
            </div>
          </div>
          
          <!-- Content -->
          <div class="px-6 py-6">
            <p class="text-gray-700 mb-4">
              Are you sure you want to cancel flight <strong>{{ flight.id }}</strong>?
            </p>
            
            <!-- Flight Info Card -->
            <div class="bg-gray-50 rounded-xl p-5 space-y-3 border border-gray-200">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Route</span>
                <span class="text-lg font-bold text-gray-900">
                  {{ flight.originAirportCode }} → {{ flight.destinationAirportCode }}
                </span>
              </div>
              
              <div class="border-t border-gray-200"></div>
              
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Status</span>
                <span :class="[
                  'px-3 py-1 rounded-full text-xs font-bold',
                  flight.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                ]">
                  {{ flight.status }}
                </span>
              </div>
              
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Airline</span>
                <span class="font-semibold text-gray-900">{{ flight.airlineName }}</span>
              </div>
              
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Departure</span>
                <span class="font-semibold text-gray-900">{{ formatDateTime(flight.departureTime) }}</span>
              </div>
            </div>
            
            <!-- Warning Message -->
            <div class="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
              <div class="text-xl">⚠️</div>
              <div class="flex-1">
                <p class="text-sm text-yellow-800">
                  This action will mark the flight as <strong>cancelled</strong> and prevent new bookings. 
                  Active bookings may need to be handled separately.
                </p>
              </div>
            </div>
          </div>
          
          <!-- Footer -->
          <div class="px-6 py-4 border-t border-gray-200 flex gap-3">
            <VButton
              variant="secondary"
              class="flex-1"
              @click="emit('close')"
              :disabled="loading"
            >
              Cancel
            </VButton>
            
            <VButton
              variant="primary"
              class="flex-1 bg-red-600 hover:bg-red-700"
              @click="emit('confirm')"
              :disabled="loading"
            >
              {{ loading ? 'Cancelling...' : 'Cancel Flight' }}
            </VButton>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.95);
}
</style>