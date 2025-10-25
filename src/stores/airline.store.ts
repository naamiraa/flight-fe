import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Airline } from '@/interfaces/airline.interface';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'; 


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const useAirlineStore = defineStore('airline', () => {
  const airlines = ref<Airline[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchAirlines() {
    loading.value = true;
    error.value = null;

    try {
      const response = await axios.get<CommonResponseInterface<Airline[]>>(`${API_BASE_URL}/airlines/all`);
      airlines.value = response.data.data;

    } catch (err: any) {
      console.error('Error fetching airlines:', err);
      const message = err.response?.data?.message || err.message || 'Failed to fetch airlines';
      error.value = message;
      toast.error(message);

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