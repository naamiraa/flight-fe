<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAirplaneStore } from '@/stores/airplane.store';
import { storeToRefs } from 'pinia';

const route = useRoute();
const airplaneStore = useAirplaneStore(); 
const { currentAirplane: airplane, loading } = storeToRefs(airplaneStore);


onMounted(async () => {
  const id = route.params.id as string;
  await airplaneStore.getAirplaneById(id);
});
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 p-8">
    <div class="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-3xl font-bold text-gray-900 flex items-center gap-2">
          ✈️ Airplane Details
        </h1>
        <router-link
          to="/airplanes"
          class="text-blue-600 hover:text-blue-800 font-medium text-sm transition"
        >
          ← Back to List
        </router-link>
      </div>

      <div v-if="loading" class="text-center py-16 text-gray-500">
        <div class="text-6xl mb-4 animate-bounce">🌀</div>
        <p class="text-lg font-medium">Loading airplane data...</p>
      </div>

      <div v-else-if="airplane" class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          <div>
            <p class="text-gray-500 text-sm uppercase font-semibold">Airplane ID</p>
            <p class="text-gray-900 font-medium text-lg">{{ airplane.id }}</p>
          </div>

          <div>
            <p class="text-gray-500 text-sm uppercase font-semibold">Model</p>
            <p class="text-gray-900 font-medium text-lg">{{ airplane.model }}</p>
          </div>

          <div>
            <p class="text-gray-500 text-sm uppercase font-semibold">Airline</p>
            <p class="text-gray-900 font-medium text-lg">{{ airplane.airlineName }}</p>
          </div>

          <div>
            <p class="text-gray-500 text-sm uppercase font-semibold">Seat Capacity</p>
            <p class="text-gray-900 font-medium text-lg">{{ airplane.seatCapacity }}</p>
          </div>

          <div>
            <p class="text-gray-500 text-sm uppercase font-semibold">Manufacture Year</p>
            <p class="text-gray-900 font-medium text-lg">{{ airplane.manufactureYear }}</p>
          </div>

          <div>
            <p class="text-gray-500 text-sm uppercase font-semibold">Status</p>
            <p
              :class="[
                'font-semibold text-lg',
                airplane.isDeleted ? 'text-red-500' : 'text-green-600'
              ]"
            >
              {{ airplane.isDeleted ? 'Inactive' : 'Active' }}
            </p>
          </div>
        </div>

        <div
          class="mt-8 bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-100 rounded-xl p-5"
        >
          <h3 class="font-semibold text-blue-800 mb-2">ℹ️ Information</h3>
          <p class="text-blue-700 text-sm">
            This page shows detailed information about the selected airplane, including its model,
            airline, capacity, and current status.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>