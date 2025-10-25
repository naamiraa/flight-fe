import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { Airplane, AirplaneFilters } from '@/interfaces/airplane.interface';
import { toast } from 'vue-sonner';
import axios from 'axios';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const API_BASE_URL = 'http://localhost:8080/api';

const currentAirplane = ref<Airplane | null>(null);

export const useAirplaneStore = defineStore('airplane', () => {
  const airplanes = ref<Airplane[]>([]);
  const registeredAirplane = ref<Airplane | null>(null);
  const currentAirplane = ref<Airplane | null>(null);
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

      const response = await axios.get<CommonResponseInterface<Airplane[]>>(`${API_BASE_URL}/airplanes/all`, { params });
      
      airplanes.value = response.data.data;
      
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to load airplanes';
      error.value = message;
      toast.error(message);
    }
    finally {
      loading.value = false;
    }
  };

  const deactivateAirplane = async (id: string) => {
    loading.value = true;
    error.value = null;
    try {
      await axios.post(`${API_BASE_URL}/airplanes/${id}/delete`);
      
      toast.success('Airplane deactivated successfully!');
      await fetchAirplanes(); 
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to deactivate airplane';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };

  const activateAirplaneById = async (id: string) => {
    loading.value = true;
    error.value = null;
    try {
      await axios.post(`${API_BASE_URL}/airplanes/${id}/activate`);
      
      toast.success('Airplane activated successfully!');
      await fetchAirplanes(); 
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to activate airplane';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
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
      const response = await axios.post<CommonResponseInterface<Airplane>>(`${API_BASE_URL}/airplanes/create`, payload);
      
      registeredAirplane.value = response.data.data;
      airplanes.value.push(response.data.data); 
      
      toast.success('Airplane registered successfully!');
      return true;
    } catch (err: any) {
      console.error('--- ERROR ASLI DARI AXIOS ---');
      console.error(err);
      if (err.response) {
          console.error('--- DATA RESPONSE DARI BACKEND ---');
          console.error(err.response.data);
      }
      
      let message = 'Failed to register airplane';

      if (err.response && err.response.data) {
        if (err.response.data.errors && Array.isArray(err.response.data.errors) && err.response.data.errors.length > 0) {
          message = err.response.data.errors[0].defaultMessage;
        } else if (err.response.data.message) {
          message = err.response.data.message;
        } else if (err.response.data.error) {
          message = err.response.data.error;
        } else {
          message = err.message;
        }
      } else {
        message = err.message;
      }

      error.value = message;
      toast.error(message);
      return false; 
      
    } finally {
      loading.value = false;
    }
  };


  const getAirplaneById = async (id: string) => {
    loading.value = true;
    error.value = null;
    currentAirplane.value = null; 
    try {
      const response = await axios.get<CommonResponseInterface<Airplane>>(`${API_BASE_URL}/airplanes/${id}`);
      currentAirplane.value = response.data.data;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to fetch airplane by ID';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };

const updateAirplane = async (id: string, payload: any): Promise<boolean> => {
  loading.value = true;
  error.value = null;

  try {
    await axios.put(`${API_BASE_URL}/airplanes/${id}/update`, payload);
    toast.success('Airplane updated successfully!');

    const index = airplanes.value.findIndex(a => a.id === id);
    if (index !== -1 && airplanes.value[index]) {
      airplanes.value[index] = {
        ...airplanes.value[index],
        ...payload,
      };
    }

    return true;
  }catch (err: any) {
        let message = 'Failed to update airplane'; 
        if (err.response && err.response.data) {
          if (err.response.data.errors && Array.isArray(err.response.data.errors) && err.response.data.errors.length > 0) {
            message = err.response.data.errors[0].defaultMessage;
          } else if (err.response.data.message) {
            message = err.response.data.message;
          } else if (err.response.data.error) {
            message = err.response.data.error;
          } else {
            message = err.message;
          }
        } else {
          message = err.message;
        }

        error.value = message;
        toast.error(message); 
        return false; 
        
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
    currentAirplane,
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
    getAirplaneById,
    updateAirplane,
  };
});