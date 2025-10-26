<!-- src/components/flight/VSeatMap.vue -->
<script setup lang="ts">
import type { Seat } from '@/interfaces/seat.interface';

interface Props {
  seats: Seat[];
  classType: string;
}

defineProps<Props>();

const getSeatColor = (seat: Seat) => {
  return seat.isBooked
    ? 'bg-red-100 text-red-600 border border-red-300'
    : 'bg-emerald-100 text-emerald-700 border border-emerald-300 hover:bg-emerald-200';
};
</script>

<template>
  <div class="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
    <!-- Header -->
    <div class="flex items-center justify-between mb-5">
      <h4 class="text-lg font-semibold text-gray-800">{{ classType }} Seat Map</h4>
      <div class="flex items-center gap-4 text-sm">
        <div class="flex items-center gap-2">
          <div class="w-4 h-4 rounded-md bg-emerald-200 border border-emerald-400"></div>
          <span class="text-gray-600">Available</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-4 h-4 rounded-md bg-red-200 border border-red-400"></div>
          <span class="text-gray-600">Booked</span>
        </div>
      </div>
    </div>

    <!-- Seat Grid -->
    <div class="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2">
      <div
        v-for="seat in seats"
        :key="seat.id"
        :class="[
          'p-2 rounded-lg text-center text-xs font-semibold transition-all duration-200 select-none',
          getSeatColor(seat),
          !seat.isBooked ? 'hover:shadow-md cursor-pointer transform hover:scale-105' : 'opacity-70 cursor-not-allowed'
        ]"
        :title="seat.isBooked ? `Booked by ${seat.passengerName}` : 'Available'"
      >
        {{ seat.seatCode.split('-').pop() }}
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="seats.length === 0" class="text-center py-8 text-gray-500 italic">
      No seats available
    </div>
  </div>
</template>
