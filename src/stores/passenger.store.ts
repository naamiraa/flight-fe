import { defineStore } from 'pinia';
import type { PassengerResponse } from '@/interfaces/passenger.interface';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import axios from 'axios';
import { toast } from 'vue-sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';

export const usePassengerStore = defineStore('passenger', {

  state: () => ({
    passengers: [] as PassengerResponse[],
    loading: false,
    error: null as string | null,
  }),

  getters: {
    
  },

  actions: {

    async fetchAllPassengers(search: string = '') {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get<CommonResponseInterface<PassengerResponse[]>>(`${API_BASE_URL}/passengers/all`, {
          params: { search: search || undefined }
        });
        this.passengers = response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || 'Failed to load passengers';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },
  },
  
});