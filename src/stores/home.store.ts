import { defineStore } from "pinia";
import type { HomeResponse } from "@/interfaces/home.interface";
import { toast } from "vue-sonner";
import axios from "axios";
import type { CommonResponseInterface } from "@/interfaces/common.response.interface";

const BASE_URL = import.meta.env.VITE_API_URL;

export const useHomeStore = defineStore("home", {

  state: () => ({
    dashboard: null as HomeResponse | null,
    loading: false,
    error: null as string | null,
  }),


  getters: {
  },


  actions: {
    async fetchDashboard() {
      this.loading = true;
      this.error = null;

      // === CEK TOKEN ===
      const token = localStorage.getItem('token');
      if (!token) {
        // Kalau ga ada token, ga usah lanjut
        this.loading = false;
        return; 
      }

      try {
        const response = await axios.get<CommonResponseInterface<HomeResponse>>(BASE_URL);
        this.dashboard = response.data.data;
      } catch (err: any) {
        console.error("Error fetching dashboard:", err); 
        const message = err.response?.data?.message || err.message || "Failed to load dashboard data";
        this.error = message;
        toast.error(message); 
      } finally {
        this.loading = false;
      }
    },
  },

});