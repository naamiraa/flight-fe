<script setup lang="ts">
import type { Airplane } from '@/interfaces/airplane.interface';

interface Props {
  airplanes: Airplane[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  edit: [id: string];
   detail: [id: string];
  deactivate: [id: string];
  activate: [id: string];
}>();

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// helper buat status label & style
const getStatusLabel = (isDeleted: boolean) => (isDeleted ? 'Inactive' : 'Active');
const getStatusClass = (isDeleted: boolean) =>
  isDeleted
    ? 'bg-gray-100 text-gray-600'
    : 'bg-green-100 text-green-700';
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <tr>
            <th class="px-6 py-4 text-left text-sm font-semibold">No</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Registration Number</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Airline</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Model</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Seat Capacity</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Manufacture Year</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Status</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Created At</th>
            <th class="px-6 py-4 text-left text-sm font-semibold">Updated At</th>
            <th class="px-6 py-4 text-center text-sm font-semibold">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr
            v-for="(airplane, index) in airplanes"
            :key="airplane.id"
            class="hover:bg-blue-50 transition-colors duration-200"
          >
            <td class="px-6 py-4 text-sm text-gray-700">{{ index + 1 }}</td>
            <td class="px-6 py-4 text-sm font-semibold text-gray-900">{{ airplane.id }}</td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ airplane.airlineName }}</td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ airplane.model }}</td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ airplane.seatCapacity }}</td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ airplane.manufactureYear }}</td>
            
            <!-- Status pakai isDeleted -->
            <td>
            <span
                class="px-3 py-1 rounded-full text-sm font-semibold"
                :class="getStatusClass(airplane.isDeleted)"
            >
                {{ airplane.isDeleted ? 'Inactive' : 'Active' }}
            </span>
            </td>

            <td class="px-6 py-4 text-sm text-gray-600">{{ formatDate(airplane.createdAt) }}</td>
            <td class="px-6 py-4 text-sm text-gray-600">{{ formatDate(airplane.updatedAt) }}</td>

            <td class="px-6 py-4">
              <div class="flex items-center justify-center gap-2">
                <!-- Kalau pesawatnya aktif, tampilkan tombol Edit -->
                <button
                  v-if="!airplane.isDeleted"
                  @click="emit('edit', airplane.id)"
                  class="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                  title="Edit"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414
                      a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>

                <!-- Kalau pesawatnya inactive, tampilkan tombol Detail -->
                <button
                  v-else
                  @click="emit('detail', airplane.id)"
                  class="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                  title="View Details"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5s8.268 2.943
                      9.542 7c-1.274 4.057-5.065 7-9.542 7s-8.268-2.943-9.542-7z"
                    />
                  </svg>
                </button>


                <button
                  v-if="!airplane.isDeleted"
                  @click="emit('deactivate', airplane.id)"
                  class="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200"
                  title="Deactivate"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M18.364 18.364A9 9 0 005.636 5.636m12.728
                      12.728A9 9 0 015.636 5.636m12.728
                      12.728L5.636 5.636" />
                  </svg>
                </button>

                <button
                  v-else
                  @click="emit('activate', airplane.id)"
                  class="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors duration-200"
                  title="Activate"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0
                      11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
