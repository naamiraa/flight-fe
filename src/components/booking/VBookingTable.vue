<script setup lang="ts">
import type { Booking } from '@/interfaces/booking.interface';
import VButton from '@/components/common/VButton.vue'; 

interface Props {
  bookings: Booking[];
}

defineProps<Props>();

const emit = defineEmits<{
  detail: [id: string];
  cancel: [id: string];
}>();

const getStatusColor = (status: string) => {
  const colors: any = {
    'Unpaid': 'bg-yellow-100 text-yellow-700',
    'Paid': 'bg-blue-100 text-blue-700',
    'Cancelled': 'bg-red-100 text-red-700',
    'Rescheduled': 'bg-purple-100 text-purple-700'
  };
  return colors[status] || 'bg-gray-100 text-gray-700';
};

const formatDateTime = (datetime: string) => {
  const date = new Date(datetime);
  return date.toLocaleString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// const canCancel = (booking: Booking) => {
//   return booking.status === 'Unpaid' || booking.status === 'Paid';
// };

const canCancel = (booking: Booking) => {
  // 1. Cek status booking (HARUS 'Unpaid' atau 'Paid')
  const validBookingStatus = booking.status === 'Unpaid' || 
                             booking.status === 'Paid';

  // 2. Cek status penerbangan (HARUS 'Scheduled' atau 'Delayed')
  const validFlightStatus = booking.flightStatus === 'Scheduled' || 
                            booking.flightStatus === 'Delayed';

  // Tombol cancel HANYA muncul jika KEDUA kondisi terpenuhi
  return validBookingStatus && validFlightStatus;
};
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <tr>
            <th class="px-6 py-4 text-left text-sm font-semibold">No</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Booking ID</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Flight Number</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Route</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Class</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Contact Info</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Passengers</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Total Price</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Status</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Created At</th>
            <th class="px-6 py-4 text-center text-sm font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr 
            v-for="(booking, index) in bookings" 
            :key="booking.id"
            class="hover:bg-blue-50 transition-colors duration-200"
          >
            <td class="px-6 py-4 text-sm text-gray-700">{{ index + 1 }}</td>
            <td class="px-6 py-4 text-sm font-semibold text-gray-900">{{ booking.id }}</td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ booking.flightNumber }}</td>
            <td class="px-6 py-4 text-sm font-semibold text-gray-900">
              {{ booking.originAirportCode }} → {{ booking.destinationAirportCode }}
            </td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ booking.classType }}</td>
            <td class="px-6 py-4 text-sm text-gray-700">
              <div>{{ booking.contactEmail }}</div>
              <div class="text-xs text-gray-500">{{ booking.contactPhone }}</div>
            </td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ booking.passengerCount }}</td>
            <td class="px-6 py-4 text-sm font-bold text-gray-900">
              Rp {{ booking.totalPrice.toLocaleString('id-ID') }}
            </td>
            <td class="px-6 py-4 text-sm">
              <span :class="['px-3 py-1 rounded-full text-xs font-bold', getStatusColor(booking.status)]">
                {{ booking.status }}
              </span>
            </td>
            <td class="px-6 py-4 text-sm text-gray-600">{{ formatDateTime(booking.createdAt) }}</td>
            <td class="px-6 py-4">
              <div class="flex items-center justify-center gap-2">
                <VButton
                  @click="emit('detail', booking.id)"
                  variant="outline"  size="sm"  title="Detail"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                  </svg>
                  <span>Detail</span>
                </VButton>
                 
                <VButton
                  v-if="canCancel(booking)"
                   @click="emit('cancel', booking.id)"
                  variant="outline"  size="sm"
                  class="!border-red-600 !text-red-600 !hover:bg-red-50"  title="Cancel"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                  <span>Cancel</span>
                </VButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>