import { defineStore } from "pinia";
import { ref } from "vue";
import type { HomeResponse } from "@/interfaces/home.interface";
import { toast } from "vue-sonner";
import axios from "axios";
import type { CommonResponseInterface } from "@/interfaces/common.response.interface";

const BASE_URL = import.meta.env.VITE_API_URL;

export const useHomeStore = defineStore("home", () => {
  const dashboard = ref<HomeResponse | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchDashboard = async () => {
    loading.value = true;
    error.value = null;
    try {
      const response = await axios.get<CommonResponseInterface<HomeResponse>>(BASE_URL);
      dashboard.value = response.data.data;

    } catch (err: any) {
      console.error("Error fetching dashboard:", err); 
      const message = err.response?.data?.message || err.message || "Failed to load dashboard data";
      error.value = message;
      toast.error(message); 

    } finally {
      loading.value = false;
    }
  };

  return {
    dashboard,
    loading,
    error,
    fetchDashboard,
  };
});