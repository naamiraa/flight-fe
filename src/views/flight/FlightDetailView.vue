<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import VButton from '@/components/common/VButton.vue';
import VSeatMap from '@/components/flight/VSeatMap.vue';
import { toast } from 'vue-sonner';

import { useFlightStore } from '@/stores/flight.store';
import { useAuthStore } from '@/stores/auth.store'; 
import { storeToRefs } from 'pinia';

const router = useRouter();
const route = useRoute();
const flightId = route.params.id as string;

const flightStore = useFlightStore();
const authStore = useAuthStore();

const { loading, currentFlight: flight, error } = storeToRefs(flightStore);

const expandedClasses = ref<Set<number>>(new Set());
const expandedBookings = ref<Set<string>>(new Set()); 


const isAdmin = computed(() => {
  const role = authStore.user?.role;
  return role === 'Superadmin' || role === 'FlightAirline';
});

const canUpdate = computed(() => {
  return isAdmin.value && 
         flight.value &&
         (flight.value.status === 'Scheduled' || flight.value.status === 'Delayed') &&
         !flight.value.isDeleted;
});

const canCancel = computed(() => {
    return isAdmin.value && 
           flight.value && 
           (flight.value.status === 'Scheduled' || flight.value.status === 'Delayed') &&
           !flight.value.isDeleted;
});

const canBook = computed(() => {
  return !isAdmin.value && 
         flight.value &&
         flight.value.status === 'Scheduled' &&
         !flight.value.isDeleted;
});

onMounted(async () => {
  try {
    await flightStore.fetchFlightById(flightId);

    if (!flight.value) {
      router.push('/flight/all'); 
    }
  } catch (err) {
      console.error("Unexpected error in onMounted:", err);
      toast.error('An unexpected error occurred loading flight details.');
      router.push('/flight/all');
  }
});


const toggleSeatMap = (classId: number) => {
  if (expandedClasses.value.has(classId)) {
    expandedClasses.value.delete(classId);
  } else {
    expandedClasses.value.add(classId);
  }
};

const toggleBooking = (bookingId: string) => {
  if (expandedBookings.value.has(bookingId)) {
    expandedBookings.value.delete(bookingId);
  } else {
    expandedBookings.value.add(bookingId);
  }
};

const getStatusColor = (status: string | undefined) => { 
  if (!status) return 'bg-gray-100 text-gray-700 border-gray-300';
  const colors: any = {
    'Scheduled': 'bg-blue-100 text-blue-700 border-blue-300',
    'In Flight': 'bg-green-100 text-green-700 border-green-300',
    'Finished': 'bg-gray-100 text-gray-700 border-gray-300',
    'Delayed': 'bg-yellow-100 text-yellow-700 border-yellow-300',
    'Cancelled': 'bg-red-100 text-red-700 border-red-300',
    // Booking Status
    'Paid': 'bg-green-100 text-green-700 border-green-300',
    'Unpaid': 'bg-orange-100 text-orange-700 border-orange-300',
    'Rescheduled': 'bg-purple-100 text-purple-700 border-purple-300'
  };
  return colors[status] || 'bg-gray-100 text-gray-700 border-gray-300';
};

const formatDateTime = (datetime: string | undefined) => { 
  if (!datetime) return 'N/A';
  const date = new Date(datetime);
  return date.toLocaleString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
}

const handleUpdate = () => {
  router.push(`/flight/${flightId}/edit`); 
};

const handleBook = () => {
  router.push(`/bookings/create?flightId=${flightId}`);
};

const handleCancel = async () => {
  if (confirm('Are you sure you want to cancel this flight? This action cannot be undone.')) {
    try {
        // FIX: Menggunakan method cancelFlightById sesuai store
        await flightStore.cancelFlightById(flightId); 
        toast.success('Flight cancelled successfully');
        // toast success sudah ada di store
    } catch (e) {
        // error handling
        toast.error('Failed to cancel flight');
    }
  }
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 pb-10">
    <div class="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-8 py-6">
        <div class="flex items-center gap-3">
          <button
            @click="router.push('/flight/all')"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="text-3xl font-bold text-gray-900">{{ flightId }}</h1>
        </div>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-32">
      <div class="text-center">
        <div class="text-7xl mb-4 animate-bounce">✈️</div>
        <p class="text-gray-600 font-medium text-lg">Loading flight details...</p>
      </div>
    </div>

    <div v-else-if="flight" class="max-w-7xl mx-auto px-8 py-8 space-y-6">
      
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-start justify-between mb-6">
          <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-1">{{ flight.id }}</h2>
            <p class="text-lg text-gray-600">{{ flight.airlineName }}</p>
          </div>
          <span :class="['px-4 py-2 rounded-full text-sm font-bold border-2', getStatusColor(flight.status)]">
            {{ flight.status }}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-4 mb-6">
          <div class="text-center">
            <div class="text-4xl mb-2">🛫</div>
            <p class="text-2xl font-bold text-gray-900">{{ flight.originAirportCode }}</p>
            <p class="text-sm font-semibold text-gray-700">{{ flight.originAirportName }}</p>
            <p class="text-xs text-gray-500">{{ flight.originCity }}, {{ flight.originCountry }}</p>
          </div>
          
          <div class="flex flex-col items-center justify-center">
            <p class="text-sm text-gray-600 mb-2">{{ flight.duration }}</p>
            <div class="w-full h-1 bg-blue-300 relative">
              <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl">✈️</div>
            </div>
            <p class="text-xs text-gray-400 mt-2">Direct</p>
          </div>
          
          <div class="text-center">
            <div class="text-4xl mb-2">🛬</div>
            <p class="text-2xl font-bold text-gray-900">{{ flight.destinationAirportCode }}</p>
            <p class="text-sm font-semibold text-gray-700">{{ flight.destinationAirportName }}</p>
            <p class="text-xs text-gray-500">{{ flight.destinationCity }}, {{ flight.destinationCountry }}</p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-6 mb-6 pb-6 border-b border-gray-200">
          <div class="flex items-start gap-3">
            <div class="text-3xl">🛫</div>
            <div>
              <p class="text-sm font-semibold text-gray-600">Departure</p>
              <p class="text-lg font-bold text-gray-900">{{ formatDateTime(flight.departureTime) }}</p>
            </div>
          </div>
          
          <div class="flex items-start gap-3">
            <div class="text-3xl">🛬</div>
            <div>
              <p class="text-sm font-semibold text-gray-600">Arrival</p>
              <p class="text-lg font-bold text-gray-900">{{ formatDateTime(flight.arrivalTime) }}</p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p class="text-xs text-gray-500 mb-1">Terminal</p>
            <p class="font-semibold text-gray-900">{{ flight.terminal || '-' }}</p>
          </div>
          <div>
            <p class="text-xs text-gray-500 mb-1">Gate</p>
            <p class="font-semibold text-gray-900">{{ flight.gate || '-' }}</p>
          </div>
          <div>
            <p class="text-xs text-gray-500 mb-1">Baggage</p>
            <p class="font-semibold text-gray-900">{{ flight.baggageAllowance }} kg</p>
          </div>
          <div>
            <p class="text-xs text-gray-500 mb-1">Facilities</p>
            <p class="font-semibold text-gray-900">{{ flight.facilities || '-' }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-5">
          <div class="text-3xl">✈️</div>
          <h2 class="text-xl font-bold text-gray-900">Aircraft Information</h2>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p class="text-sm text-gray-600 mb-1">Aircraft ID</p>
            <p class="text-lg font-bold text-gray-900">{{ flight.airplaneId }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600 mb-1">Model</p>
            <p class="text-lg font-bold text-gray-900">{{ flight.airplaneModel }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600 mb-1">Seat Capacity</p>
            <p class="text-lg font-bold text-gray-900">{{ flight.airplaneSeatCapacity }} seats</p>
          </div>
          <div>
            <p class="text-sm text-gray-600 mb-1">Manufacture Year</p>
            <p class="text-lg font-bold text-gray-900">{{ flight.airplaneManufactureYear }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-xl font-bold text-gray-900">Flight Classes</h2>
        </div>
        <p class="text-sm text-gray-600 mb-6">Available seat classes and pricing information</p>
        
        <div class="space-y-4">
          <div
            v-for="cls in flight.classes"
            :key="cls.id"
            class="border-2 border-gray-200 rounded-xl overflow-hidden"
          >
            <div class="bg-gradient-to-r from-gray-50 to-white p-5">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-3">
                  <div class="text-3xl">💺</div>
                  <h3 class="text-xl font-bold text-gray-900">{{ cls.classType }}</h3>
                </div>
                <div class="text-right">
                  <p class="text-2xl font-bold text-blue-600">{{ formatCurrency(cls.price) }}</p>
                  <p class="text-xs text-gray-500">per seat</p>
                </div>
              </div>
              
              <div class="grid grid-cols-4 gap-4 mb-4">
                <div>
                  <p class="text-xs text-gray-500 mb-1">Total Seats</p>
                  <p class="text-lg font-bold text-gray-900">{{ cls.seatCapacity }}</p>
                </div>
                <div>
                  <p class="text-xs text-gray-500 mb-1">Available</p>
                  <p class="text-lg font-bold text-green-600">{{ cls.availableSeats }}</p>
                </div>
                <div>
                  <p class="text-xs text-gray-500 mb-1">Booked</p>
                  <p class="text-lg font-bold text-red-600">{{ cls.bookedSeats }}</p>
                </div>
                <div>
                  <p class="text-xs text-gray-500 mb-1">Occupancy</p>
                  <p class="text-lg font-bold text-blue-600">{{ cls.occupancyRate.toFixed(1) }}%</p>
                </div>
              </div>
              
              <button
                @click="toggleSeatMap(cls.id)"
                class="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold rounded-lg transition-colors"
              >
                <span>{{ expandedClasses.has(cls.id) ? 'Hide' : 'Show' }} Seat Map</span>
                <svg
                  :class="['w-4 h-4 transition-transform', expandedClasses.has(cls.id) ? 'rotate-180' : '']"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>
            </div>
            
            <div v-if="expandedClasses.has(cls.id)" class="p-5 bg-gray-50 border-t-2 border-gray-200">
              <VSeatMap :seats="cls.seats" :class-type="cls.classType" />
            </div>
          </div>
        </div>
      </div>

      <div v-if="isAdmin" class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-1 h-6 bg-green-600 rounded-full"></div>
          <h2 class="text-xl font-bold text-gray-900">Bookings & Passengers</h2>
        </div>
        <p class="text-sm text-gray-600 mb-6">List of all bookings and registered passengers</p>

        <div class="overflow-hidden border border-gray-200 rounded-lg">
          <div v-if="!flight.bookings || flight.bookings.length === 0" class="p-8 text-center text-gray-500">
              <p class="text-4xl mb-2">📝</p>
              <p>No bookings found for this flight.</p>
          </div>

          <div v-else class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                  <thead class="bg-gray-50 text-gray-600 border-b border-gray-200">
                      <tr>
                          <th class="px-6 py-3 font-semibold">Booking ID</th>
                          <th class="px-6 py-3 font-semibold">Contact Email</th>
                          <th class="px-6 py-3 font-semibold">Passengers</th>
                          <th class="px-6 py-3 font-semibold">Status</th>
                          <th class="px-6 py-3 font-semibold text-right">Action</th>
                      </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                      <template v-for="booking in flight.bookings" :key="booking.id">
                          <tr class="hover:bg-gray-50 transition-colors">
                              <td class="px-6 py-4 font-medium text-gray-900">{{ booking.id }}</td>
                              <td class="px-6 py-4 text-gray-600">{{ booking.contactEmail }}</td>
                              <td class="px-6 py-4">
                                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                      {{ booking.passengerCount }} pax
                                  </span>
                              </td>
                              <td class="px-6 py-4">
                                  <span :class="['px-2 py-1 rounded text-xs font-bold border', getStatusColor(booking.status)]">
                                      {{ booking.status }}
                                  </span>
                              </td>
                              <td class="px-6 py-4 text-right">
                                  <button 
                                      @click="toggleBooking(booking.id)"
                                      class="text-blue-600 hover:text-blue-800 font-medium text-xs"
                                  >
                                      {{ expandedBookings.has(booking.id) ? 'Hide Passengers' : 'View Passengers' }}
                                  </button>
                              </td>
                          </tr>
                          
                          <tr v-if="expandedBookings.has(booking.id)" class="bg-gray-50">
                              <td colspan="5" class="px-6 py-4">
                                  <div class="border rounded-lg bg-white overflow-hidden">
                                      <div class="px-4 py-2 bg-gray-100 border-b text-xs font-bold text-gray-500 uppercase">
                                          Passenger List
                                      </div>
                                      <table class="w-full text-sm">
                                          <thead class="text-gray-500">
                                              <tr>
                                                  <th class="px-4 py-2 text-left font-medium">Full Name</th>
                                                  <th class="px-4 py-2 text-left font-medium">Seat Code</th>
                                                  <th class="px-4 py-2 text-left font-medium">Gender</th>
                                                  <th class="px-4 py-2 text-left font-medium">ID/Passport</th>
                                              </tr>
                                          </thead>
                                          <tbody class="divide-y divide-gray-100">
                                              <tr v-for="pax in booking.passengers" :key="pax.id">
                                                  <td class="px-4 py-2 text-gray-900">{{ pax.fullName }}</td>
                                                  <td class="px-4 py-2 font-mono text-blue-600 font-bold">{{ pax.seatCode || 'N/A' }}</td>
                                                  <td class="px-4 py-2 text-gray-600">{{ pax.gender }}</td>
                                                  <td class="px-4 py-2 text-gray-600">{{ pax.idPassport }}</td>
                                              </tr>
                                          </tbody>
                                      </table>
                                  </div>
                              </td>
                          </tr>
                      </template>
                  </tbody>
              </table>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-4">
          <VButton
            v-if="canUpdate"
            variant="secondary"
            icon="✏️"
            @click="handleUpdate"
            class="flex-1"
          >
            Update Flight
          </VButton>
          
          <VButton
            v-if="canBook"
            variant="primary"
            @click="handleBook"
            class="flex-1"
          >
            Book Flight
          </VButton>
          
          <VButton
            v-if="canCancel"
            variant="secondary"
            icon="❌"
            @click="handleCancel"
            class="flex-1 bg-red-50 text-red-700 hover:bg-red-100 border-red-200"
          >
            Cancel Flight
          </VButton>
        </div>
        
        <div v-if="flight.status === 'Finished'" class="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
          <p class="text-sm text-gray-600">
            ℹ️ This flight has been completed
          </p>
        </div>
      </div>
    </div>
  </div>
</template>