import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { CouponResponse } from '@/interfaces/loyalty.interface';
import { useAuthStore } from './auth.store';

const LOYALTY_API_URL = import.meta.env.VITE_LOYALTY_API_URL || 'http://localhost:8082/api/loyalty'; 

export const useLoyaltyStore = defineStore('loyalty', {
  state: () => ({
    myCoupons: [] as CouponResponse[],
    loading: false,
  }),

  getters: {
    // Hanya ambil kupon yang belum terpakai (Unused)
    availableCoupons: (state) => state.myCoupons.filter(c => !c.isUsed)
  },

  actions: {
    async fetchMyCoupons() {
      this.loading = true;
      const authStore = useAuthStore();
      const token = localStorage.getItem('token');

      if (!token) return;

      try {
        const response = await axios.get(`${LOYALTY_API_URL}/coupons/purchased`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.myCoupons = response.data.data; 

      } catch (err: any) {
        console.error('Gagal ambil kupon:', err);
      } finally {
        this.loading = false;
      }
    }
  }
});