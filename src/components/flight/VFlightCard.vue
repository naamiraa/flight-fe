<script setup lang="ts">
import type { Flight } from '@/interfaces/flight.interface';
import VButton from '@/components/common/VButton.vue';
import type { PropType } from 'vue'; 

interface Props {
  flight: Flight;
  selectable?: boolean;
  selected?: boolean;
  isBookable?: boolean;
  isUpdatable?: boolean;
  isCancelable?: boolean; 
}

const props = defineProps({
  flight: { type: Object as PropType<Flight>, required: true },
  selectable: { type: Boolean, default: false },
  selected: { type: Boolean, default: false },
  isBookable: { type: Boolean, default: false },
  isUpdatable: { type: Boolean, default: false },
  isCancelable: { type: Boolean, default: false }
});

const emit = defineEmits<{
  detail: [id: string];
  update: [id: string];
  cancel: [id: string];
  book: [flight: Flight];
  select: [flight: Flight];
}>();

const formatTime = (datetime: string) => {
  const date = new Date(datetime);
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
};

const formatDate = (datetime: string) => {
  const date = new Date(datetime);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

const getStatusColor = (status: string) => {
  const colors: any = {
    'Scheduled': 'bg-blue-100 text-blue-700',
    'In Flight': 'bg-green-100 text-green-700',
    'Finished': 'bg-gray-100 text-gray-700',
    'Delayed': 'bg-yellow-100 text-yellow-700',
    'Cancelled': 'bg-red-100 text-red-700'
  };
  return colors[status] || 'bg-gray-100 text-gray-700';
};
</script>

<template>
  <div 
    :class="[
      'bg-white rounded-xl border-2 p-6 transition-all duration-300',
      selected ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
    ]"
  >
    <div class="flex items-start justify-between mb-4">
      <div class="flex items-center gap-3">
        <div class="text-3xl">✈️</div>
        <div>
          <h3 class="font-bold text-lg text-gray-900">{{ flight.id }}</h3>
          <p class="text-sm text-gray-600">{{ flight.airlineName }} • {{ flight.airplaneModel }}</p>
        </div>
      </div>
      <span :class="['px-3 py-1 rounded-full text-xs font-bold', getStatusColor(flight.status)]">
        {{ flight.status }}
      </span>
    </div>

    <div class="grid grid-cols-3 gap-4 mb-4">
      <div>
        <p class="text-2xl font-bold text-gray-900">{{ formatTime(flight.departureTime) }}</p>
        <p class="text-sm font-semibold text-gray-700">{{ flight.originAirportCode }}</p>
        <p class="text-xs text-gray-500">{{ flight.originCity }}</p>
        <p class="text-xs text-gray-400">{{ formatDate(flight.departureTime) }}</p>
      </div>
      
      <div class="flex flex-col items-center justify-center">
        <p class="text-xs text-gray-500 mb-1">{{ flight.duration }}</p>
        <div class="w-full h-0.5 bg-gray-300 relative">
          <div class="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-400 rounded-full"></div>
        </div>
        <p class="text-xs text-gray-400 mt-1">Direct</p>
      </div>
      
      <div class="text-right">
        <p class="text-2xl font-bold text-gray-900">{{ formatTime(flight.arrivalTime) }}</p>
        <p class="text-sm font-semibold text-gray-700">{{ flight.destinationAirportCode }}</p>
        <p class="text-xs text-gray-500">{{ flight.destinationCity }}</p>
        <p class="text-xs text-gray-400">{{ formatDate(flight.arrivalTime) }}</p>
      </div>
    </div>

    <div class="border-t border-gray-200 pt-4 mb-4">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div>
          <p class="text-gray-500 text-xs">Terminal</p>
          <p class="font-semibold text-gray-900">{{ flight.terminal || '-' }}</p>
        </div>
        <div>
          <p class="text-gray-500 text-xs">Gate</p>
          <p class="font-semibold text-gray-900">{{ flight.gate || '-' }}</p>
        </div>
        <div>
          <p class="text-gray-500 text-xs">Baggage</p>
          <p class="font-semibold text-gray-900">{{ flight.baggageAllowance }} kg</p>
        </div>
        <div>
          <p class="text-gray-500 text-xs">Facilities</p>
          <p class="font-semibold text-gray-900 truncate">{{ flight.facilities || '-' }}</p>
        </div>
      </div>
    </div>

    <div class="border-t border-gray-200 pt-4 mb-4">
      <p class="text-xs font-semibold text-gray-600 mb-2">Available Classes</p>
      <div class="flex flex-wrap gap-2">
        <div 
          v-for="cls in flight.classes" 
          :key="cls.id"
          class="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
        >
          <p class="text-xs font-bold text-blue-900">{{ cls.classType }}</p>
          <p class="text-xs text-blue-700">{{ cls.availableSeats }}/{{ cls.seatCapacity }} seats</p>
          <p class="text-sm font-bold text-blue-600">Rp {{ cls.price.toLocaleString('id-ID') }}</p>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2 mt-2">
      
      <VButton
        variant="secondary"
        class="text-blue-600 hover:bg-blue-100"
        @click="emit('detail', flight.id)"
      >
        Detail
      </VButton>

      <VButton
        v-if="isUpdatable"
        variant="secondary"
        class="text-yellow-600 hover:bg-yellow-100"
        @click="emit('update', flight.id)"
      >
        Update
      </VButton>

      <VButton
        v-if="isCancelable"
        variant="secondary"
        class="text-red-600 hover:bg-red-100"
        @click="emit('cancel', flight.id)"
      >
        Cancel
      </VButton>

      <VButton
        v-if="isBookable"
        variant="primary"
        icon="🎫"
        @click="selectable ? emit('select', flight) : emit('book', flight)"
      >
        <template v-if="selectable">
          {{ selected ? '✓ Selected' : 'Select Flight' }}
        </template>
        <template v-else>
          Book Flight
        </template>
      </VButton>

    </div>
  </div>
</template>