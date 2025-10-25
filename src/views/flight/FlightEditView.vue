<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VFormGroup from '@/components/common/VFormGroup.vue';
import VDateTimePicker from '@/components/common/VDateTimePicker.vue';
import VClassConfigCard from '@/components/flight/VClassConfigCard.vue';
import { toast } from 'vue-sonner';
import { useFlightStore } from '@/stores/flight.store';
import { storeToRefs } from 'pinia';

import type { FlightCreateRequest, Flight, FlightDetail } from '@/interfaces/flight.interface';

const router = useRouter();
const route = useRoute();
const flightId = route.params.id as string;

const flightStore = useFlightStore();

const { loading, currentFlight: originalFlight } = storeToRefs(flightStore);

const loadingData = ref(true);
const airplaneLimit = ref(0);

const formData = reactive<FlightCreateRequest>({
  airlineId: '',
  airplaneId: '',
  originAirportCode: '',
  destinationAirportCode: '',
  departureTime: '',
  arrivalTime: '',
  terminal: '',
  gate: '',
  baggageAllowance: 20,
  facilities: '',
  classes: []
});

const totalCapacity = computed(() => {
  return formData.classes.reduce((sum, cls) => sum + (cls.seatCapacity || 0), 0);
});

const isCapacityExceeded = computed(() => {
  if (airplaneLimit.value === 0) return false;
  return totalCapacity.value > airplaneLimit.value;
});

onMounted(async () => {
  try {
    await flightStore.fetchFlightById(flightId);

    const flightData = originalFlight.value;

    if (!flightData) {
      toast.error('Flight data not found.');
      router.push('/flight/all');
      return;
    }
    
    formData.airlineId = flightData.airlineId;
    formData.airplaneId = flightData.airplaneId;
    formData.originAirportCode = flightData.originAirportCode;
    formData.destinationAirportCode = flightData.destinationAirportCode;
    
    formData.departureTime = formatDateTimeForInput(flightData.departureTime);
    formData.arrivalTime = formatDateTimeForInput(flightData.arrivalTime);
    
    formData.terminal = flightData.terminal || '';
    formData.gate = flightData.gate || '';
    formData.baggageAllowance = flightData.baggageAllowance;
    formData.facilities = flightData.facilities || '';
    
    formData.classes = flightData.classes.map((cls: any) => ({
      classType: cls.classType,
      seatCapacity: cls.seatCapacity,
      price: Number(cls.price)
    }));

    airplaneLimit.value = flightData.airplaneSeatCapacity || 0; 
    
  } catch (err: any) {
    router.push('/flight/all');
  } finally {
    loadingData.value = false;
  }
});

const formatDateTimeForInput = (datetime: string): string => {
  if (!datetime) return '';
  return datetime.slice(0, 16);
};

const addClass = () => {
  formData.classes.push({
    classType: '',
    seatCapacity: 0,
    price: 0
  });
};

const deleteClass = (index: number) => {
  if (formData.classes.length > 1) {
    formData.classes.splice(index, 1);
  } else {
    toast.warning('At least one class is required');
  }
};

const handleSubmit = async () => {
  if (isCapacityExceeded.value) {
    toast.error('Total capacity exceeds airplane limit');
    return;
  }

  const success = await flightStore.updateFlight(flightId, formData);
  
  if (success) {
    router.push('/flight/all');
  }
};

const handleCancel = () => {
  if (confirm('Are you sure you want to cancel? All changes will be lost.')) {
    router.push('/flight/all');
  }
};


const getStatusLabel = computed(() => {
  const status = originalFlight.value?.status?.toUpperCase();
  switch (status) {
    case 'SCHEDULED':
      return { text: 'Scheduled', color: 'text-blue-600 bg-blue-100' };
    case 'IN FLIGHT':
      return { text: 'In Flight', color: 'text-green-600 bg-green-100' };
    case 'FINISHED':
      return { text: 'Finished', color: 'text-gray-600 bg-gray-100' };
    case 'CANCELLED':
      return { text: 'Cancelled', color: 'text-red-600 bg-red-100' };
    case 'DELAYED':
      return { text: 'Delayed', color: 'text-yellow-600 bg-yellow-100' };
    default:
      return { text: 'Unknown', color: 'text-gray-600 bg-gray-100' };
  }
});
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header Section -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-6xl mx-auto px-8 py-6">
        <div class="flex items-center gap-3 mb-3">
          <button
            @click="handleCancel"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-gray-900 mb-1 tracking-tight">
              Update Flight
            </h1>
            <p class="text-gray-600">
              Updating flight {{ flightId }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loadingData" class="flex items-center justify-center py-32">
      <div class="text-center">
        <div class="text-7xl mb-4 animate-bounce">✈️</div>
        <p class="text-gray-600 font-medium text-lg">Loading flight data...</p>
      </div>
    </div>

    <div v-else class="max-w-6xl mx-auto px-8 py-8">
      <!-- Info Banner -->
      <div class="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-4">
        <div class="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">
          ℹ️
        </div>
        <div class="flex-1">
          <h3 class="font-semibold text-blue-900 mb-1 text-lg">Update Information</h3>
          <ul class="text-blue-700 text-sm space-y-1">
            <li>• Flight number, airline, airplane, and route cannot be changed</li>
            <li>• Status will be updated automatically based on schedule changes</li>
            <li>• Cannot reduce seat capacity below already booked seats</li>
            <li>• Departure time cannot be set in the past</li>
          </ul>
        </div>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Flight Identity (Read-only Display) -->
        <div class="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border-2 border-gray-300 p-6">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-1 h-6 bg-gray-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Flight Information</h2>
          </div>
          
          <div class="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
          <div>
            <p class="text-gray-600 mb-1">Flight Number</p>
            <p class="font-bold text-gray-900">{{ originalFlight?.id }}</p>
          </div>
          <div>
            <p class="text-gray-600 mb-1">Airline</p>
            <p class="font-bold text-gray-900">{{ originalFlight?.airlineName }}</p>
          </div>
          <div>
            <p class="text-gray-600 mb-1">Airplane</p>
            <p class="font-bold text-gray-900">{{ originalFlight?.airplaneModel }}</p>
          </div>
          <div>
            <p class="text-gray-600 mb-1">Route</p>
            <p class="font-bold text-gray-900">{{ originalFlight?.originAirportCode }} → {{ originalFlight?.destinationAirportCode }}</p>
          </div>

          <div>
            <p class="text-gray-600 mb-1">Current Status</p>
            <p
              :class="[
                'font-bold inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm',
                getStatusLabel.color
              ]"
            >
              {{ getStatusLabel.text }}
            </p>
          </div>
        </div>

        </div>

        <!-- Schedule & Details Card -->
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Schedule & Details</h2>
          </div>
          <p class="text-sm text-gray-600 mb-5">Update flight schedule and operational details</p>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <VFormGroup
              label="Departure Time"
              :required="true"
              description="Must be in the future"
            >
              <VDateTimePicker
                v-model="formData.departureTime"
                :min="new Date().toISOString().slice(0, 16)"
              />
            </VFormGroup>

            <VFormGroup
              label="Arrival Time"
              :required="true"
              description="Must be after departure"
            >
              <VDateTimePicker
                v-model="formData.arrivalTime"
                :min="formData.departureTime"
              />
            </VFormGroup>

            <VFormGroup
              label="Terminal"
              description="e.g., Terminal 1"
            >
              <VInput
                v-model="formData.terminal"
                placeholder="e.g., Terminal 1"
                icon="🏢"
              />
            </VFormGroup>

            <VFormGroup
              label="Gate"
              description="e.g., A12"
            >
              <VInput
                v-model="formData.gate"
                placeholder="e.g., A12"
                icon="🚪"
              />
            </VFormGroup>

            <VFormGroup
              label="Baggage Allowance (kg)"
              :required="true"
            >
              <VInput
                v-model.number="formData.baggageAllowance"
                type="number"
                placeholder="20"
                icon="🧳"
              />
            </VFormGroup>

            <VFormGroup
              label="Facilities"
              description="e.g., WiFi, Meal, Entertainment"
            >
              <VInput
                v-model="formData.facilities"
                placeholder="WiFi, Meal, Entertainment"
                icon="✨"
              />
            </VFormGroup>
          </div>
        </div>

        <!-- Class Configuration Card -->
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center justify-between mb-5">
            <div class="flex items-center gap-2">
              <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
              <h2 class="text-xl font-bold text-gray-900">Class Configuration</h2>
            </div>
            <VButton
              type="button"
              variant="secondary"
              icon="➕"
              size="sm"
              @click="addClass"
            >
              Add Class
            </VButton>
          </div>
          <p class="text-sm text-gray-600 mb-5">Update seat classes and pricing</p>
          
          <div class="space-y-4">
            <VClassConfigCard
              v-for="(cls, index) in formData.classes"
              :key="index"
              :class-data="cls"
              :class-number="index + 1"
              :can-delete="formData.classes.length > 1"
              @update:class-type="cls.classType = $event"
              @update:seat-capacity="cls.seatCapacity = $event"
              @update:price="cls.price = $event"
              @delete="deleteClass(index)"
            />
          </div>

          <!-- Capacity Summary -->
          <div class="mt-6 pt-6 border-t border-gray-200">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-gray-700">Total Capacity:</span>
                <span :class="[
                  'text-2xl font-bold',
                  isCapacityExceeded ? 'text-red-600' : 'text-blue-600'
                ]">
                  {{ totalCapacity }} seats
                </span>
              </div>
              
              <div class="flex items-center gap-2">
                <span class="text-sm font-medium text-gray-600">Airplane Limit:</span>
                <span class="text-xl font-bold text-gray-900">{{ airplaneLimit }} seats</span>
              </div>
            </div>
            
            <div v-if="isCapacityExceeded" class="mt-3 bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
              <span class="text-red-600">⚠️</span>
              <p class="text-sm text-red-700 font-medium">
                Total capacity exceeds airplane limit!
              </p>
            </div>
          </div>
        </div>

        <!-- Status Update Info -->
        <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-5 flex items-start gap-4">
          <div class="flex-shrink-0 w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center text-xl">
            ⚡
          </div>
          <div class="flex-1">
            <h3 class="font-semibold text-yellow-900 mb-1 text-lg">Automatic Status Updates</h3>
            <ul class="text-yellow-700 text-sm space-y-1">
              <li>• <strong>Scheduled → Delayed</strong>: If you set departure time later than original</li>
              <li>• <strong>Scheduled/Delayed → In Flight</strong>: If current time is between departure and arrival</li>
              <li>• <strong>In Flight → Finished</strong>: If current time is after arrival</li>
            </ul>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-4">
          <VButton
            type="button"
            variant="secondary"
            icon="❌"
            @click="handleCancel"
            class="flex-1"
          >
            Cancel
          </VButton>
          
          <VButton
            type="submit"
            variant="primary"
            icon="✅"
            :disabled="loading || isCapacityExceeded"
            class="flex-1"
          >
            {{ loading ? 'Updating...' : 'Update Flight' }}
          </VButton>
        </div>
      </form>
    </div>
  </div>
</template>