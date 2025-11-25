<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useFlightStore } from '@/stores/flight.store';
import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VSelect from '@/components/common/VSelect.vue';
import VToggle from '@/components/common/VToggle.vue';
import VFlightCard from '@/components/flight/VFlightCard.vue';
import VEmptyState from '@/components/airplane/VEmptyState.vue';

import { useAuthStore } from '@/stores/auth.store';

import VCancelFlightModal from '@/components/flight/VCancelFlightModal.vue';


const showCancelModal = ref(false);
const showSuccessModal = ref(false);
const selectedFlight = ref<any>(null);

const authStore = useAuthStore();


const router = useRouter();
const flightStore = useFlightStore();

const isAdmin = computed(() => {
  const role = authStore.user?.role;
  return role === 'Superadmin' || role === 'FlightAirline';
});

const canSeeInactiveFilter = computed(() => {
  const role = authStore.user?.role;
  return role === 'Superadmin' || role === 'FlightAirline';
});

const isCustomer = computed(() => {
  return !isAdmin.value;
});

onMounted(() => {
  flightStore.filters.showInactive = false;
  flightStore.fetchFlights();
});

const handleCreateFlight = () => {
  router.push('/flight/create');
};

const handleDetail = (id: string) => {
  router.push(`/flight/${id}`);
};

const handleUpdate = (id: string) => {
  router.push(`/flight/${id}/edit`);
};

const handleCancel = (id: string) => {
  const flight = flightStore.filteredFlights.find(f => f.id === id);
  if (flight) {
    selectedFlight.value = flight;
    showCancelModal.value = true;
  }
};

const confirmCancelFlight = async () => {
  if (!selectedFlight.value) return;
  try {
    await flightStore.cancelFlightById(selectedFlight.value.id);
    showCancelModal.value = false;
    showSuccessModal.value = true;
  } catch (error) {
    console.error('Failed to cancel flight:', error);
  }
};



const handleBook = (flight: any) => {
  if (flightStore.tripMode.type === 'one-way') {
    router.push(`/bookings/create?flightId=${flight.id}`);
  }
};

const handleSelectFlight = (flight: any) => {
  if (flightStore.tripMode.type === 'round-trip') {
    if (!flightStore.tripMode.departureFlight) {
      flightStore.selectDepartureFlight(flight);
    } else if (!flightStore.tripMode.returnFlight) {
      flightStore.selectReturnFlight(flight);
    }
  }
};

const handleProceedToBooking = () => {
  const departureId = flightStore.tripMode.departureFlight?.id;
  const returnId = flightStore.tripMode.returnFlight?.id;
  router.push(
    `/bookings/create?departureFlightId=${departureId}&returnFlightId=${returnId}`
  );
};

const isFlightSelected = (flightId: string) => {
  return (
    flightStore.tripMode.departureFlight?.id === flightId ||
    flightStore.tripMode.returnFlight?.id === flightId
  );
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 mb-1 tracking-tight">
            Flight Management
          </h1>
          <p class="text-gray-600">Search and manage all flights</p>
        </div>
        
        <VButton 
          v-if="isAdmin" 
          variant="primary" 
          icon="➕" 
          @click="handleCreateFlight"
        >
          Create Flight
        </VButton>
        </div>
    </div>

    <div class="max-w-7xl mx-auto px-8 py-8">
      <!-- Trip Mode Selector -->
      <section class="mb-6">
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-4">
            <button
              @click="flightStore.switchTripMode('one-way')"
              :class="[
                'px-6 py-3 rounded-lg font-semibold transition-all duration-200',
                flightStore.tripMode.type === 'one-way'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              🛫 One Way
            </button>

            <button
              @click="flightStore.switchTripMode('round-trip')"
              :class="[
                'px-6 py-3 rounded-lg font-semibold transition-all duration-200',
                flightStore.tripMode.type === 'round-trip'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              🔄 Round Trip
            </button>
          </div>

          <!-- Round Trip Progress -->
          <div
            v-if="flightStore.tripMode.type === 'round-trip'"
            class="mt-4 pt-4 border-t border-gray-200"
          >
            <div class="flex items-center gap-4">
              <div class="flex items-center gap-2">
                <div
                  :class="[
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                    flightStore.tripMode.departureFlight
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  ]"
                >
                  {{ flightStore.tripMode.departureFlight ? '✓' : '1' }}
                </div>
                <span class="text-sm font-medium text-gray-700"
                  >Departure Flight</span
                >
              </div>

              <div class="flex-1 h-0.5 bg-gray-300"></div>

              <div class="flex items-center gap-2">
                <div
                  :class="[
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                    flightStore.tripMode.returnFlight
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  ]"
                >
                  {{ flightStore.tripMode.returnFlight ? '✓' : '2' }}
                </div>
                <span class="text-sm font-medium text-gray-700"
                  >Return Flight</span
                >
              </div>
            </div>

            <!-- Selected summary -->
            <div
              v-if="flightStore.selectedSummary"
              class="mt-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border"
            >
              {{ flightStore.selectedSummary }}
            </div>
          </div>
        </div>
      </section>

      <!-- Filters -->
      <section class="mb-8">
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center justify-between mb-5">
            <div class="flex items-center gap-2">
              <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
              <h2 class="text-lg font-bold text-gray-900">Filters</h2>
            </div>
            <VButton
              variant="secondary"
              icon="🔄"
              size="sm"
              @click="flightStore.resetFilters(); flightStore.fetchFlights();"
            >
              Reset
            </VButton>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <VInput
              v-model="flightStore.filters.origin"
              placeholder="Origin airport..."
              icon="🛫"
            />

            <VInput
              v-model="flightStore.filters.destination"
              placeholder="Destination airport..."
              icon="🛬"
            />

            <VInput
              v-model="flightStore.filters.airline"
              placeholder="Airline..."
              icon="🏢"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <VSelect
              v-model="flightStore.filters.status"
              :options="['Scheduled', 'In Flight', 'Finished', 'Delayed', 'Cancelled']"
              placeholder="All Status"
            />

            <VInput
              v-model="flightStore.filters.search"
              placeholder="Search flight number or airline..."
            />

            <div class="flex items-center">
              <VToggle
                v-if="canSeeInactiveFilter"
                v-model="flightStore.filters.showInactive"
                label="Show Inactive"
              />
            </div>
          </div>

          <div class="mt-4 pt-4 border-t border-gray-200">
            <VButton
              variant="primary"
              icon="🔍"
              @click="flightStore.fetchFlights()"
              class="w-full"
            >
              Search Flights
            </VButton>
          </div>
        </div>
      </section>

      <!-- Proceed to Booking -->
      <section
        v-if="
          flightStore.tripMode.type === 'round-trip' &&
          flightStore.canProceedToBooking
        "
        class="mb-8"
      >
        <div
          class="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="text-4xl">✅</div>
              <div>
                <h3 class="text-xl font-bold text-green-900 mb-1">
                  Both Flights Selected!
                </h3>
                <p class="text-sm text-green-700">
                  You can now proceed to booking for your round trip
                </p>
              </div>
            </div>
            <VButton
              variant="primary"
              icon="🎫"
              size="lg"
              @click="handleProceedToBooking"
            >
              Proceed to Booking
            </VButton>
          </div>
        </div>
      </section>

      <!-- Flight List -->
      <section>
          <!--loading -->
        <VEmptyState
          v-if="flightStore.loadingDeparture"
          title="Loading Flights..."
          description="Please wait while we fetch the latest flight data."
          icon="⏳"
        />


        <!-- error -->
        <VEmptyState
          v-else-if="flightStore.error"
          title="Failed to Load Flights"
          :description="flightStore.error"
          icon="⚠️"
        />

        <template v-else>
          <h2 class="text-2xl font-bold text-gray-800 mb-3">
            {{ flightStore.currentViewLabel }}
          </h2>

          <div v-if="flightStore.filteredFlights.length > 0" class="space-y-4">
            <VFlightCard
              v-for="flight in flightStore.filteredFlights"
              :key="flight.id"
              :flight="flight"
              
              :selectable="flightStore.tripMode.type === 'round-trip'"
              :selected="isFlightSelected(flight.id)"

              :is-updatable="isAdmin && (flight.status === 'Scheduled' || flight.status === 'Delayed') && !flight.isDeleted"
              :is-cancelable="isAdmin && flight.status !== 'Cancelled' && !flight.isDeleted"
              
              :is-bookable="isCustomer && flight.status === 'Scheduled' && !flight.isDeleted"

              @detail="handleDetail"
              @update="handleUpdate"
              @cancel="handleCancel"
              @book="handleBook"
              @select="handleSelectFlight"
            />
          </div>

          <!-- Kl ada data -->
          <VEmptyState
            v-else
            title="No Flights Found"
            description="We couldn't find any flights matching your criteria. Try adjusting your filters or create a new flight."
            icon="✈️"
          />
        </template>
      </section>

      <VCancelFlightModal
        :show="showCancelModal"
        :flight="selectedFlight"
        :loading="flightStore.loading"
        @close="showCancelModal = false"
        @confirm="confirmCancelFlight"
      />

      <VSuccessCancelModal
        :show="showSuccessModal"
        :flight-id="selectedFlight?.id || ''"
        @close="showSuccessModal = false"
      />


    </div>
  </div>
</template>
