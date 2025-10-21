import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { getAllAirplanes, deleteAirplane, activateAirplane, AirplaneService } from '@/services/airplane.service';
import type { Airplane, AirplaneFilters } from '@/interfaces/airplane.interface';
import { toast } from 'vue-sonner';

export const useAirplaneStore = defineStore('airplane', () => {
  const airplanes = ref<Airplane[]>([]);
  const registeredAirplane = ref<Airplane | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const filters = ref<AirplaneFilters>({
    search: '',
    status: '',
    airline: '',
    model: '',
    manufactureYear: ''
  });

  const filteredAirplanes = computed(() => {
    let result = airplanes.value;

    if (filters.value.search) {
      const searchLower = filters.value.search.toLowerCase();
      result = result.filter(airplane =>
        airplane.id.toLowerCase().includes(searchLower) ||
        airplane.model.toLowerCase().includes(searchLower) ||
        airplane.airlineName.toLowerCase().includes(searchLower)
      );
    }

    if (filters.value.status) {
      result = result.filter(airplane =>
        filters.value.status === 'Active' ? !airplane.isDeleted : airplane.isDeleted
      );
    }

    if (filters.value.airline) {
      result = result.filter(airplane => airplane.airlineId === filters.value.airline);
    }

    if (filters.value.model) {
      result = result.filter(airplane =>
        airplane.model.toLowerCase().includes(filters.value.model.toLowerCase())
      );
    }

    if (filters.value.manufactureYear) {
      result = result.filter(
        airplane => airplane.manufactureYear === Number(filters.value.manufactureYear)
      );
    }

    return result;
  });

  const uniqueAirlines = computed(() => {
    const airlinesMap = new Map<string, string>();
    airplanes.value.forEach(a => airlinesMap.set(a.airlineId, a.airlineName));
    return Array.from(airlinesMap, ([value, label]) => ({ label, value }));
  });

  const uniqueModels = computed(() =>
    [...new Set(airplanes.value.map(a => a.model))].sort()
  );

  const uniqueYears = computed(() =>
    [...new Set(airplanes.value.map(a => a.manufactureYear))].sort((a, b) => b - a)
  );

  const fetchAirplanes = async () => {
    loading.value = true;
    error.value = null;
    try {
      const params: any = {};

      if (filters.value.airline) params.airlineId = filters.value.airline;
      if (filters.value.model) params.model = filters.value.model;
      if (filters.value.manufactureYear)
        params.manufactureYear = Number(filters.value.manufactureYear);
      if (filters.value.status === 'Active') params.isDeleted = false;
      else if (filters.value.status === 'Inactive') params.isDeleted = true;

      const response = await getAllAirplanes(params);
      airplanes.value = response; 
    } catch (err: any) {
      const message = err.message || 'Failed to load airplanes';
      error.value = message;
      toast.error(message);
    }
    finally {
          loading.value = false;
        }
      };

  const deactivateAirplane = async (id: string) => {
    try {
      await deleteAirplane(id);
      toast.success('Airplane deactivated successfully!');
      await fetchAirplanes();
    } catch (err: any) {
      toast.error(err.message || 'Failed to deactivate airplane');
      throw err;
    }
  };

  const activateAirplaneById = async (id: string) => {
    try {
      await activateAirplane(id);
      toast.success('Airplane activated successfully!');
      await fetchAirplanes();
    } catch (err: any) {
      toast.error(err.message || 'Failed to activate airplane');
      throw err;
    }
  };

  const registerAirplane = async (payload: {
    airlineId: string;
    model: string;
    seatCapacity: number;
    manufactureYear: number;
  }) => {
    loading.value = true;
    error.value = null;
    try {
      const data = await AirplaneService.createAirplane(payload);
      registeredAirplane.value = data;
      toast.success('Airplane registered successfully!');
    } catch (err: any) {
      console.error(err);
      error.value = 'Failed to register airplane';
      toast.error(error.value);
    } finally {
      loading.value = false;
    }
  };

  const resetFilters = () => {
    filters.value = {
      search: '',
      status: '',
      airline: '',
      model: '',
      manufactureYear: ''
    };
  };

  watch(filters, fetchAirplanes, { deep: true });

  return {
    airplanes,
    registeredAirplane,
    filteredAirplanes,
    uniqueAirlines,
    uniqueModels,
    uniqueYears,
    filters,
    loading,
    error,
    fetchAirplanes,
    registerAirplane,
    deactivateAirplane,
    activateAirplaneById,
    resetFilters,
  };
});
