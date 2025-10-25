<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'; 
import { useRouter } from 'vue-router';
import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VSelect from '@/components/common/VSelect.vue';
import VFormGroup from '@/components/common/VFormGroup.vue';
import VSuccessModal from '@/components/airplane/VSuccessModal.vue';
import { useAirplaneStore } from '@/stores/airplane.store';
import { useAirlineStore } from '@/stores/airline.store'; 
import { storeToRefs } from 'pinia';

import type { Airline } from '@/interfaces/airline.interface';
import type { Airplane } from '@/interfaces/airplane.interface';
import { toast } from 'vue-sonner';
import type { AirplaneCreateRequest } from '@/interfaces/airplane.interface';


const router = useRouter();
const airplaneStore = useAirplaneStore();
const airlineStore = useAirlineStore();
const { loading, registeredAirplane } = storeToRefs(airplaneStore);
const { airlines } = storeToRefs(airlineStore); 


const showSuccessModal = ref(false);
const createdAirplane = ref<Airplane | null>(null);

const formData = reactive<AirplaneCreateRequest>({
  airlineId: '',
  model: '',
  seatCapacity: 0,
  manufactureYear: new Date().getFullYear()
});

onMounted(async () => {
  await airlineStore.fetchAirlines();
});


const handleSubmit = async () => {
  const success = await airplaneStore.registerAirplane(formData);
  if (success) {
    createdAirplane.value = registeredAirplane.value; 
    showSuccessModal.value = true;
  }
};

const handleCancel = () => {
  if (confirm('Are you sure you want to cancel? All data will be lost.')) {
    router.push('/airplanes');
  }
};

const handleViewAll = () => {
  showSuccessModal.value = false;
  router.push('/airplanes');
};

const handleRegisterAnother = () => {
  showSuccessModal.value = false;
  createdAirplane.value = null;
  formData.airlineId = '';
  formData.model = '';
  formData.seatCapacity = 0;
  formData.manufactureYear = new Date().getFullYear();
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-4xl mx-auto px-8 py-6">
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
              Register New Airplane
            </h1>
            <p class="text-gray-600">
              Add a new airplane to your aircraft fleet
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Form -->
    <div class="max-w-4xl mx-auto px-8 py-8">
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-8">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Airline -->
          <VFormGroup
            label="Airline"
            :required="true"
            description="Select the airline that owns this aircraft"
          >
            <VSelect
              v-model="formData.airlineId"
              :options="airlines.map(a => ({ label: a.name, value: a.id }))"
              placeholder="Select airline"
              icon="🏢"
            />
          </VFormGroup>

          <!-- Model -->
          <VFormGroup
            label="Aircraft Model"
            :required="true"
            description="Enter the full model name of the aircraft"
          >
            <VInput
              v-model="formData.model"
              placeholder="e.g., Boeing 737-800, Airbus A320"
              icon="✈️"
            />
          </VFormGroup>

          <!-- Seat Capacity -->
          <VFormGroup
            label="Seat Capacity"
            :required="true"
            description="Total passenger seat capacity"
          >
            <VInput
              v-model.number="formData.seatCapacity"
              type="number"
              placeholder="e.g., 180"
              icon="💺"
            />
          </VFormGroup>

          <!-- Manufacture Year -->
          <VFormGroup
            label="Manufacture Year"
            :required="true"
            description="Year the aircraft was manufactured (1900–2025)"
          >
            <VInput
              v-model.number="formData.manufactureYear"
              type="number"
              placeholder="e.g., 2025"
              icon="📅"
            />
          </VFormGroup>

          <!-- Info -->
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-5">
            <div class="flex items-start gap-3">
              <div class="text-2xl">ℹ️</div>
              <div>
                <h4 class="font-semibold text-blue-900 mb-1">Auto-generated Registration Number</h4>
                <p class="text-sm text-blue-700">
                  The registration number (e.g., GA-ABC) will be automatically generated after successful registration.
                </p>
              </div>
            </div>
          </div>

          <!-- Buttons -->
          <div class="flex items-center gap-4 pt-4">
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
              :disabled="loading"
              class="flex-1"
            >
              {{ loading ? 'Registering...' : 'Register Airplane' }}
            </VButton>
          </div>
        </form>
      </div>

      <!-- Guidelines -->
      <div class="mt-6 bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl p-6">
        <div class="flex items-start gap-4">
          <div class="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">
            💡
          </div>
          <div class="flex-1">
            <h3 class="font-semibold text-blue-900 mb-2 text-lg">Registration Guidelines</h3>
            <ul class="text-blue-700 text-sm space-y-1">
              <li>• Ensure all aircraft information is accurate before submitting</li>
              <li>• Registration number will be assigned automatically</li>
              <li>• Seat capacity should include only passenger seats</li>
              <li>• Manufacture year must be between 1900 and 2025</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <VSuccessModal
      :show="showSuccessModal"
      :airplane="createdAirplane"
      @close="showSuccessModal = false"
      @view-all="handleViewAll"
      @register-another="handleRegisterAnother"
    />
  </div>
</template>
