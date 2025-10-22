// src/views/CreateFlightView.vue
<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VSelect from '@/components/common/VSelect.vue';
import VFormGroup from '@/components/common/VFormGroup.vue';
import VDateTimePicker from '@/components/common/VDateTimePicker.vue';
import VClassConfigCard from '@/components/flight/VClassConfigCard.vue';
import { createFlight, getAirports } from '@/services/flight.service';
import { AirlineService } from '@/services/airline.service';
import { getAllAirplanes } from '@/services/airplane.service';
import type { FlightCreateRequest, ClassFlightCreate, Airport } from '@/interfaces/flight.interface';
import type { Airplane } from '@/interfaces/airplane.interface';
import type { Airline } from '@/interfaces/airline.interface';
import { toast } from 'vue-sonner';

const router = useRouter();

const airlines = ref<Airline[]>([]);
const airplanes = ref<Airplane[]>([]);
const airports = ref<Airport[]>([]);
const loading = ref(false);

const formData = reactive<FlightCreateRequest>({
  airlineId: '',
  airplaneId: '',
  originAirportCode: '',
  destinationAirportCode: '',
  departureTime: '',
  arrivalTime: '',
  terminal: '',
  gate: '',
  baggageAllowance: 0,
  facilities: '',
  classes: [
    { classType: '', seatCapacity: 0, price: 0 }
  ]
});

const selectedAirplane = computed(() => {
  return airplanes.value.find(a => a.id === formData.airplaneId);
});

const totalCapacity = computed(() => {
  return formData.classes.reduce((sum, cls) => sum + (cls.seatCapacity || 0), 0);
});

const airplaneLimit = computed(() => {
  return selectedAirplane.value?.seatCapacity || 0;
});

const isCapacityExceeded = computed(() => {
  return totalCapacity.value > airplaneLimit.value;
});

onMounted(async () => {
  try {
    const [airlinesRes, airplanesRes, airportsRes] = await Promise.all([
      AirlineService.getAllAirlines(),
      getAllAirplanes(),
      getAirports()
    ]);
    
    airlines.value = airlinesRes;
    airplanes.value = airplanesRes.filter((a: Airplane) => !a.isDeleted);
    airports.value = airportsRes;
  } catch (err: any) {
    toast.error('Failed to load form data');
  }
});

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
  }
};

const validateForm = (): boolean => {
  if (!formData.airlineId) {
    toast.error('Please select an airline');
    return false;
  }
  
  if (!formData.airplaneId) {
    toast.error('Please select an airplane');
    return false;
  }
  
  if (!formData.originAirportCode) {
    toast.error('Please select origin airport');
    return false;
  }
  
  if (!formData.destinationAirportCode) {
    toast.error('Please select destination airport');
    return false;
  }
  
  if (formData.originAirportCode === formData.destinationAirportCode) {
    toast.error('Origin and destination must be different');
    return false;
  }
  
  if (!formData.departureTime) {
    toast.error('Please select departure time');
    return false;
  }
  
  if (!formData.arrivalTime) {
    toast.error('Please select arrival time');
    return false;
  }
  
  if (new Date(formData.departureTime) >= new Date(formData.arrivalTime)) {
    toast.error('Arrival time must be after departure time');
    return false;
  }
  
  if (formData.classes.length === 0) {
    toast.error('Please add at least one class');
    return false;
  }
  
  for (const cls of formData.classes) {
    if (!cls.classType) {
      toast.error('Please select class type for all classes');
      return false;
    }
    if (cls.seatCapacity <= 0) {
      toast.error('Seat capacity must be greater than 0');
      return false;
    }
    if (cls.price <= 0) {
      toast.error('Price must be greater than 0');
      return false;
    }
  }
  
  if (isCapacityExceeded.value) {
    toast.error('Total capacity exceeds airplane limit');
    return false;
  }
  
  return true;
};

const handleSubmit = async () => {
  if (!validateForm()) return;
  
  loading.value = true;
  try {
    await createFlight(formData);
    toast.success('Flight created successfully!');
    router.push('/flight/all');
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Failed to create flight');
  } finally {
    loading.value = false;
  }
};

const handleCancel = () => {
  if (confirm('Are you sure you want to cancel? All data will be lost.')) {
    router.push('/flight/all');
  }
};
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
              Create New Flight
            </h1>
            <p class="text-gray-600">
              Add new flight to the system with complete details
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-6xl mx-auto px-8 py-8">
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Basic Information Card -->
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Basic Information</h2>
          </div>
          <p class="text-sm text-gray-600 mb-5">Flight details and airline information</p>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <VFormGroup
              label="Airline"
              :required="true"
              description="Select the operating airline"
            >
              <VSelect
                v-model="formData.airlineId"
                :options="airlines.map(a => a.id)"
                placeholder="Select airline"
                icon="🏢"
              />
            </VFormGroup>

            <VFormGroup
              label="Airplane"
              :required="true"
              description="Select aircraft for this flight"
            >
              <VSelect
                v-model="formData.airplaneId"
                :options="airplanes.map(a => a.id)"
                placeholder="Select airplane"
                icon="✈️"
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

        <!-- Route Information Card -->
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Route Information</h2>
          </div>
          <p class="text-sm text-gray-600 mb-5">Origin, destination, and schedule details</p>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <VFormGroup
              label="Origin Airport"
              :required="true"
              description="Departure airport"
            >
              <VSelect
                v-model="formData.originAirportCode"
                :options="airports.map(a => ({
  label: `${a.name} (${a.iata || a.fs})`,
  value: a.iata || a.fs
}))"

                placeholder="Select origin airport"
                icon="🛫"
              />
            </VFormGroup>

            <VFormGroup
              label="Destination Airport"
              :required="true"
              description="Arrival airport"
            >
              <VSelect
  v-model="formData.destinationAirportCode"
:options="airports.map(a => ({
  label: `${a.name} (${a.iata || a.fs})`,
  value: a.iata || a.fs
}))"
  placeholder="Select destination airport"
  icon="🛬"
/>
            </VFormGroup>

            <VFormGroup
              label="Departure Time"
              :required="true"
              description="Date and time of departure"
            >
              <VDateTimePicker
                v-model="formData.departureTime"
                :min="new Date().toISOString().slice(0, 16)"
              />
            </VFormGroup>

            <VFormGroup
              label="Arrival Time"
              :required="true"
              description="Date and time of arrival"
            >
              <VDateTimePicker
                v-model="formData.arrivalTime"
                :min="formData.departureTime"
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
          <p class="text-sm text-gray-600 mb-5">Configure seat classes and pricing</p>
          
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
            {{ loading ? 'Creating...' : 'Create Flight' }}
          </VButton>
        </div>
      </form>
    </div>
  </div>
</template>