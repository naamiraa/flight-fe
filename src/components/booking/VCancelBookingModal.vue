<script setup lang="ts">
import VModal from '@/components/common/VModal.vue';
import VButton from '@/components/common/VButton.vue';
import type { Booking } from '@/interfaces/booking.interface';

interface Props {
  show: boolean;
  booking: Booking | null;
  loading?: boolean;
}

defineProps<Props>();

const emit = defineEmits<{
  close: [];
  confirm: [];
}>();

const getStatusColor = (status: string) => {
  const colors: any = {
    'Unpaid': 'bg-yellow-100 text-yellow-700',
    'Paid': 'bg-blue-100 text-blue-700'
  };
  return colors[status] || 'bg-gray-100 text-gray-700';
};
</script>

<template>
  <Transition name="modal">
    <div
      v-if="show && booking"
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
              <h3 class="text-xl font-bold text-gray-900">Confirm Booking Cancellation</h3>
            </div>
          </div>
          
          <!-- Content -->
          <div class="px-6 py-6">
            <p class="text-gray-700 mb-4">
              Are you sure you want to cancel booking <strong>{{ booking.id }}</strong>?
            </p>
            
            <!-- Booking Info Card -->
            <div class="bg-gray-50 rounded-xl p-5 space-y-3 border border-gray-200 mb-4">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Flight:</span>
                <span class="text-lg font-bold text-gray-900">{{ booking.flightNumber }}</span>
              </div>
              
              <div class="border-t border-gray-200"></div>
              
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Route:</span>
                <span class="font-semibold text-gray-900">
                  {{ booking.originAirportCode }} → {{ booking.destinationAirportCode }}
                </span>
              </div>
              
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Status:</span>
                <span :class="['px-3 py-1 rounded-full text-xs font-bold', getStatusColor(booking.status)]">
                  {{ booking.status }}
                </span>
              </div>
              
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Total Passengers:</span>
                <span class="font-semibold text-gray-900">{{ booking.passengerCount }}</span>
              </div>
              
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Total Price:</span>
                <span class="font-bold text-blue-600">Rp {{ booking.totalPrice.toLocaleString('id-ID') }}</span>
              </div>
            </div>
            
            <!-- Warning Message -->
            <div class="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <div class="text-xl">⚠️</div>
              <div class="flex-1">
                <p class="text-sm text-red-800 font-medium mb-2">
                  This action will cancel the booking.
                </p>
                <ul class="text-sm text-red-700 space-y-1">
                  <li>• All seat assignments will be released</li>
                  <li>• This action cannot be undone</li>
                  <li v-if="booking.status === 'Paid'" class="font-semibold">• Refund will be processed according to airline policy</li>
                </ul>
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
              {{ loading ? 'Cancelling...' : 'Cancel Booking' }}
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