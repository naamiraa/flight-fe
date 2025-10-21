import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Airline } from '@/interfaces/airline.interface';
import { AirlineService } from '@/services/airline.service';

export const useAirlineStore = defineStore('airline', () => {
  const airlines = ref<Airline[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchAirlines() {
    loading.value = true;
    error.value = null;

    try {
      airlines.value = await AirlineService.getAllAirlines();
    } catch (err: any) {
      console.error('Error fetching airlines:', err);
      error.value = 'Failed to fetch airlines';
    } finally {
      loading.value = false;
    }
  }

  return {
    airlines,
    loading,
    error,
    fetchAirlines,
  };
});
