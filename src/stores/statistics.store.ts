import { defineStore } from 'pinia';
import type { BookingStatsResponse } from '@/interfaces/statistics.interface';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import axios from 'axios';
import { toast } from 'vue-sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';

export const useStatisticsStore = defineStore('statistics', {

  state: () => ({
    stats: null as BookingStatsResponse | null,
    loading: false,
    error: null as string | null,
  }),


  getters: {
  },


  actions: {
    async fetchBookingStats(month: number, year: number) {
      this.loading = true;
      this.error = null;
      this.stats = null; 
      try {
        const response = await axios.get<CommonResponseInterface<BookingStatsResponse>>(
          `${API_BASE_URL}/statistics/booking`,
          {
            params: { month, year }
          }
        );
        this.stats = response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || 'Failed to load statistics';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },
  },

});