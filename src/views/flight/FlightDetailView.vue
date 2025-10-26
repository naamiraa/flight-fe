// src/views/FlightDetail.vue
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import VButton from '@/components/common/VButton.vue';
import VSeatMap from '@/components/flight/VSeatMap.vue';
// 1. REMOVE incorrect import
// import { getFlightDetail } from '@/services/flight.store';
import type { FlightDetail } from '@/interfaces/flight.interface';
import { toast } from 'vue-sonner';

// 2. IMPORT the correct store hook and storeToRefs
import { useFlightStore } from '@/stores/flight.store';
import { storeToRefs } from 'pinia';

const router = useRouter();
const route = useRoute();
const flightId = route.params.id as string;

// 3. INITIALIZE the store
const flightStore = useFlightStore();

// 4. GET reactive state from the store
// Alias currentFlight to flight to match the rest of your template code
const { loading, currentFlight: flight, error } = storeToRefs(flightStore);

// 5. REMOVE local refs that are now handled by the store
// const loading = ref(true);
// const flight = ref<FlightDetail | null>(null);
const expandedClasses = ref<Set<number>>(new Set());

// --- Computed properties remain the same, they use `flight.value` ---
const canUpdate = computed(() => {
  return flight.value &&
         (flight.value.status === 'Scheduled' || flight.value.status === 'Delayed') &&
         !flight.value.isDeleted;
});

const canBook = computed(() => {
  return flight.value &&
         flight.value.status === 'Scheduled' &&
         !flight.value.isDeleted;
});

// 6. UPDATE onMounted
onMounted(async () => {
  // REMOVE local loading = true; (store handles it)
  try {
    // CALL the store action
    await flightStore.fetchFlightById(flightId);

    // Check if the fetch failed (store sets error, currentFlight remains null)
    if (!flight.value) {
      // Toast error is already handled by the store's catch block
      router.push('/flight/all'); // Redirect if fetch failed
    }
  } catch (err) {
      // Catch unexpected errors during the call itself (less likely)
      console.error("Unexpected error in onMounted:", err);
      toast.error('An unexpected error occurred loading flight details.');
      router.push('/flight/all');
  }
  // REMOVE finally block (store handles loading state)
});

// --- Other methods remain the same ---
const toggleSeatMap = (classId: number) => {
  if (expandedClasses.value.has(classId)) {
    expandedClasses.value.delete(classId);
  } else {
    expandedClasses.value.add(classId);
  }
};

const getStatusColor = (status: string | undefined) => { // Add undefined check
  if (!status) return 'bg-gray-100 text-gray-700 border-gray-300';
  const colors: any = {
    'Scheduled': 'bg-blue-100 text-blue-700 border-blue-300',
    'In Flight': 'bg-green-100 text-green-700 border-green-300',
    'Finished': 'bg-gray-100 text-gray-700 border-gray-300',
    'Delayed': 'bg-yellow-100 text-yellow-700 border-yellow-300',
    'Cancelled': 'bg-red-100 text-red-700 border-red-300'
  };
  return colors[status] || 'bg-gray-100 text-gray-700 border-gray-300';
};

const formatDateTime = (datetime: string | undefined) => { // Add undefined check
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

const handleUpdate = () => {
  router.push(`/flight/${flightId}/edit`); // Changed path
};

const handleBook = () => {
  router.push(`/bookings/create?flightId=${flightId}`);
};

const handleCancel = () => {
  if (confirm('Are you sure you want to cancel this flight?')) {
    // TODO: Implement cancel flight (needs a store action)
    toast.info('Cancel flight functionality not yet implemented.');
  }
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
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

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-32">
      <div class="text-center">
        <div class="text-7xl mb-4 animate-bounce">✈️</div>
        <p class="text-gray-600 font-medium text-lg">Loading flight details...</p>
      </div>
    </div>

    <div v-else-if="flight" class="max-w-7xl mx-auto px-8 py-8 space-y-6">
      <!-- Flight Header Card -->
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

        <!-- Route Visualization -->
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

        <!-- Departure & Arrival -->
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

        <!-- Flight Details -->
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

      <!-- Aircraft Information -->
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

      <!-- Flight Classes -->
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
                  <p class="text-2xl font-bold text-blue-600">Rp {{ cls.price.toLocaleString('id-ID') }}</p>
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

      <!-- Action Buttons -->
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
            icon="🎫"
            @click="handleBook"
            class="flex-1"
          >
            Book Flight
          </VButton>
          
          <VButton
            v-if="canUpdate"
            variant="secondary"
            icon="❌"
            @click="handleCancel"
            class="flex-1"
          >
            Cancel Flight
          </VButton>
        </div>
        
        <div v-if="flight.status === 'Finished'" class="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
          <p class="text-sm text-gray-600">
            ℹ️ This flight has been completed and cannot be modified
          </p>
        </div>
      </div>
    </div>
  </div>
</template>