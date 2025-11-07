import { defineStore } from 'pinia';
import type { Airplane, AirplaneFilters } from '@/interfaces/airplane.interface';
import { toast } from 'vue-sonner';
import axios from 'axios';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const API_BASE_URL = 'http://localhost:8080/api';


export const useAirplaneStore = defineStore('airplane', {

  state: () => ({
    airplanes: [] as Airplane[],
    registeredAirplane: null as Airplane | null,
    currentAirplane: null as Airplane | null,
    loading: false,
    error: null as string | null,
    filters: {
      search: '',
      status: '',
      airline: '',
      model: '',
      manufactureYear: ''
    } as AirplaneFilters,
  }),

  
  getters: {
    filteredAirplanes(state): Airplane[] {
      let result = state.airplanes;

      if (state.filters.search) {
        const searchLower = state.filters.search.toLowerCase();
        result = result.filter(airplane =>
          airplane.id.toLowerCase().includes(searchLower) ||
          airplane.model.toLowerCase().includes(searchLower) ||
          airplane.airlineName.toLowerCase().includes(searchLower)
        );
      }

      if (state.filters.status) {
        result = result.filter(airplane =>
          state.filters.status === 'Active' ? !airplane.isDeleted : airplane.isDeleted
        );
      }

      if (state.filters.airline) {
        result = result.filter(airplane => airplane.airlineId === state.filters.airline);
      }

      if (state.filters.model) {
        result = result.filter(airplane =>
          airplane.model.toLowerCase().includes(state.filters.model.toLowerCase())
        );
      }

      if (state.filters.manufactureYear) {
        result = result.filter(
          airplane => airplane.manufactureYear === Number(state.filters.manufactureYear)
        );
      }

      return result;
    },

    uniqueAirlines(state): { label: string, value: string }[] {
      const airlinesMap = new Map<string, string>();
      state.airplanes.forEach(a => airlinesMap.set(a.airlineId, a.airlineName));
      return Array.from(airlinesMap, ([value, label]) => ({ label, value }));
    },

    uniqueModels(state): string[] {
      return [...new Set(state.airplanes.map(a => a.model))].sort();
    },

    uniqueYears(state): number[] {
      return [...new Set(state.airplanes.map(a => a.manufactureYear))].sort((a, b) => b - a);
    },
  },

  actions: {
    async fetchAirplanes() {
      this.loading = true;
      this.error = null;
      try {
        const params: any = {};

        if (this.filters.airline) params.airlineId = this.filters.airline;
        if (this.filters.model) params.model = this.filters.model;
        if (this.filters.manufactureYear)
          params.manufactureYear = Number(this.filters.manufactureYear);
        if (this.filters.status === 'Active') params.isDeleted = false;
        else if (this.filters.status === 'Inactive') params.isDeleted = true;

        const response = await axios.get<CommonResponseInterface<Airplane[]>>(`${API_BASE_URL}/airplanes/all`, { params });
        
        this.airplanes = response.data.data;
        
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to load airplanes';
        this.error = message;
        toast.error(message);
      }
      finally {
        this.loading = false;
      }
    },

    async deactivateAirplane(id: string) {
      this.loading = true;
      this.error = null;
      try {
        await axios.post(`${API_BASE_URL}/airplanes/${id}/delete`);
        
        toast.success('Airplane deactivated successfully!');
        await this.fetchAirplanes(); 
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to deactivate airplane';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    async activateAirplaneById(id: string) {
      this.loading = true;
      this.error = null;
      try {
        await axios.post(`${API_BASE_URL}/airplanes/${id}/activate`);
        
        toast.success('Airplane activated successfully!');
        await this.fetchAirplanes(); 
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to activate airplane';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    async registerAirplane(payload: {
      airlineId: string;
      model: string;
      seatCapacity: number;
      manufactureYear: number;
    }) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.post<CommonResponseInterface<Airplane>>(`${API_BASE_URL}/airplanes/create`, payload);
        
        this.registeredAirplane = response.data.data;
        this.airplanes.push(response.data.data); 
        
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

        this.error = message; 
        toast.error(message);
        return false; 
        
      } finally {
        this.loading = false;
      }
    },


    async getAirplaneById(id: string) {
      this.loading = true;
      this.error = null;
      this.currentAirplane = null; 
      try {
        const response = await axios.get<CommonResponseInterface<Airplane>>(`${API_BASE_URL}/airplanes/${id}`);
        this.currentAirplane = response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to fetch airplane by ID';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    async updateAirplane(id: string, payload: any): Promise<boolean> {
      this.loading = true;
      this.error = null;

      try {
        await axios.put(`${API_BASE_URL}/airplanes/${id}/update`, payload);
        toast.success('Airplane updated successfully!');

        const index = this.airplanes.findIndex(a => a.id === id);
        if (index !== -1 && this.airplanes[index]) {
          this.airplanes[index] = {
            ...this.airplanes[index],
            ...payload,
          };
        }

        return true;
      } catch (err: any) {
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

          this.error = message;
          toast.error(message); 
          return false; 
          
        } finally {
          this.loading = false;
        }
    },

    resetFilters() {
      this.filters = {
        search: '',
        status: '',
        airline: '',
        model: '',
        manufactureYear: ''
      };
      
    
    },
  },

});