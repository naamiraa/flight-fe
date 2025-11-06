import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { BookingStatsResponse } from '@/interfaces/statistics.interface';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import axios from 'axios';
import { toast } from 'vue-sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const useStatisticsStore = defineStore('statistics', () => {
  // --- STATE ---
  const stats = ref<BookingStatsResponse | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // --- ACTIONS ---
  const fetchBookingStats = async (month: number, year: number) => {
    loading.value = true;
    error.value = null;
    stats.value = null;
    try {
      const response = await axios.get<CommonResponseInterface<BookingStatsResponse>>(
        `${API_BASE_URL}/statistics/booking`,
        {
          params: { month, year }
        }
      );
      stats.value = response.data.data;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to load statistics';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };

  // --- RETURN ---
  return {
    stats,
    loading,
    error,
    fetchBookingStats
  };
});