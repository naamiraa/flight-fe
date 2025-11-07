import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Airline } from '@/interfaces/airline.interface';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'; 

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const useAirlineStore = defineStore('airline', {
  state: () => ({
    airlines: [] as Airline[],
    loading: false,
    error: null as string | null,
  }),
  
  actions: {
    async fetchAirlines() {
      this.loading = true;
      this.error = null;

      try {
        const response = await axios.get<CommonResponseInterface<Airline[]>>(`${API_BASE_URL}/airlines/all`);
        this.airlines = response.data.data;

      } catch (err: any) {
        console.error('Error fetching airlines:', err);
        const message = err.response?.data?.message || err.message || 'Failed to fetch airlines';
        this.error = message;
        toast.error(message);

      } finally {
        this.loading = false;
      }
    }
  },
  
});