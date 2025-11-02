import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { PassengerResponse } from '@/interfaces/passenger.interface';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import axios from 'axios';
import { toast } from 'vue-sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const usePassengerStore = defineStore('passenger', () => {
  const passengers = ref<PassengerResponse[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  
  /**
   * Mengambil semua penumpang untuk dropdown
   */
  const fetchAllPassengers = async (search: string = '') => {
    loading.value = true;
    error.value = null;
    try {
      const response = await axios.get<CommonResponseInterface<PassengerResponse[]>>(`${API_BASE_URL}/passengers/all`, {
        params: { search: search || undefined }
      });
      passengers.value = response.data.data;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to load passengers';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };

  // --- RETURN ---
  return {
    // State
    passengers,
    loading,
    error,
    
    // Actions
    fetchAllPassengers
  };
});
