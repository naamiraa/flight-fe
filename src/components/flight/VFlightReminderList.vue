<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import type { FlightReminder } from '@/interfaces/flight.interface';

const props = defineProps<{
  reminders: FlightReminder[];
  loading: boolean;
  role: string; // 'Customer' | 'Superadmin' | 'FlightAirline'
  interval: number;
}>();

const router = useRouter();

// Format Date
const formatTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
};

// Navigate to Detail Flight
const goToDetail = (flightId: string) => {
  router.push(`/flight/${flightId}`);
};

// Navigate to Bookings (Filtered)
const viewBookings = (flightId: string) => {
  router.push(`/bookings?flightNumber=${flightId}`);
};
</script>

<template>
  <div class="mt-8">
    <div class="flex items-center gap-2 mb-4">
      <div class="w-1 h-6 bg-orange-500 rounded-full"></div>
      <h2 class="text-xl font-bold text-gray-900">
        {{ role === 'Customer' ? 'Your Upcoming Flights' : `Upcoming Departures` }}
      </h2>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex gap-4 overflow-x-auto pb-4">
      <div v-for="i in 3" :key="i" class="min-w-[300px] h-48 bg-slate-100 rounded-xl animate-pulse"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="reminders.length === 0" class="bg-white border border-gray-200 rounded-xl p-8 text-center">
      <div class="text-4xl mb-2">📭</div>
      <p class="text-gray-500 font-medium">No upcoming flights found.</p>
    </div>

    <!-- List / Carousel -->
    <div v-else class="flex gap-4 overflow-x-auto pb-6 snap-x">
      <div 
        v-for="flight in reminders" 
        :key="flight.flightNumber"
        class="min-w-[320px] bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition p-5 snap-center flex flex-col justify-between"
      >
        <!-- Top: Route & Time -->
        <div>
          <div class="flex justify-between items-start mb-3">
            <span class="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded uppercase">
              {{ flight.flightNumber }}
            </span>
            <span class="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded border border-orange-100">
              ⏱️ {{ flight.remainingTime }} left
            </span>
          </div>
          
          <div class="flex items-center justify-between text-gray-900 mb-2">
            <div class="text-center">
              <p class="text-2xl font-bold">{{ flight.origin }}</p>
              <p class="text-xs text-gray-500">Origin</p>
            </div>
            <div class="text-gray-400">✈️</div>
            <div class="text-center">
              <p class="text-2xl font-bold">{{ flight.destination }}</p>
              <p class="text-xs text-gray-500">Dest</p>
            </div>
          </div>

          <div class="text-sm text-gray-600 text-center mb-4">
            Departing at <span class="font-bold">{{ formatTime(flight.departureTime) }}</span>
          </div>
        </div>

        <!-- Middle: Stats (Paid/Unpaid) -->
        <div class="flex justify-center gap-3 mb-4 border-t border-gray-100 pt-3">
          <div class="text-center">
            <span class="block text-lg font-bold text-green-600">{{ flight.totalPaidBookings }}</span>
            <span class="text-[10px] text-gray-400 uppercase font-bold">Paid Seats</span>
          </div>
          <div class="text-center pl-3 border-l border-gray-100">
            <span class="block text-lg font-bold text-gray-400">{{ flight.totalUnpaidBookings }}</span>
            <span class="text-[10px] text-gray-400 uppercase font-bold">Unpaid</span>
          </div>
        </div>

        <!-- Bottom: Actions -->
        <div class="grid grid-cols-2 gap-2 mt-auto">
          <button 
            @click="goToDetail(flight.flightNumber)" 
            class="px-3 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Details
          </button>
          <button 
            @click="viewBookings(flight.flightNumber)" 
            class="px-3 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition"
          >
            View Bookings
          </button>
        </div>
      </div>
    </div>
  </div>
</template>