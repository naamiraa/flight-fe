// src/stores/home.store.ts
import { defineStore } from "pinia";
import { ref } from "vue";
import { getDashboardData } from "@/services/home.service";
import type { HomeResponse } from "@/interfaces/home.interface";
import { toast } from "vue-sonner";

export const useHomeStore = defineStore("home", () => {
  const dashboard = ref<HomeResponse | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchDashboard = async () => {
    loading.value = true;
    error.value = null;
    try {
      dashboard.value = await getDashboardData();
    //   toast.success("Dashboard data loaded successfully!");
    } catch (err: any) {
      error.value = err.message || "Failed to load dashboard data";
      toast.error(error.value ?? "Failed to load dashboard data");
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
