import { defineStore } from 'pinia';
import type { Flight, FlightFilters, TripMode, FlightCreateRequest, FlightDetail, FlightReminder } from '@/interfaces/flight.interface';
import type { Airport } from '@/interfaces/airport.interface';
import { toast } from 'vue-sonner';
import axios from 'axios';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'; 

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const useFlightStore = defineStore('flight', {


  state: () => ({
    departureFlights: [] as Flight[],
    returnFlights: [] as Flight[],
    loadingDeparture: false,
    loadingReturn: false,
    error: null as string | null,
    currentView: 'departure' as 'departure' | 'return',
    tripMode: {
      type: 'one-way',
      departureFlight: null,
      returnFlight: null
    } as TripMode,
    filters: {
      origin: '',
      destination: '',
      airline: '',
      status: '',
      search: '',
      showInactive: false,
      // showActiveOnly: true,
    } as FlightFilters,
    airports: [] as Airport[],
    currentFlight: null as FlightDetail | null,
    loading: false,
    reminders: [] as FlightReminder[],
    loadingReminders: false, 
  }),


  getters: {
    flights(state): Flight[] {
      return state.currentView === 'departure'
        ? state.departureFlights
        : state.returnFlights;
    },

    canProceedToBooking(state): boolean {
      if (state.tripMode.type === 'one-way') {
        return state.tripMode.departureFlight !== null;
      } else {
        return (
          state.tripMode.departureFlight !== null &&
          state.tripMode.returnFlight !== null
        );
      }
    },

    filteredFlights(state): Flight[] {
    
      let list = this.flights; 
      
      if (state.filters.origin) {
        list = list.filter(flight =>
          flight.originAirportCode
            .toLowerCase()
            .includes(state.filters.origin.toLowerCase())
        );
      }
      if (state.filters.destination) {
        list = list.filter(flight =>
          flight.destinationAirportCode
            .toLowerCase()
            .includes(state.filters.destination.toLowerCase())
        );
      }
      if (state.filters.airline) {
        list = list.filter(flight =>
          flight.airlineName
            ?.toLowerCase()
            .includes(state.filters.airline.toLowerCase())
        );
      }
      if (state.filters.status) {
        list = list.filter(flight => flight.status === state.filters.status);
      }
      if (state.filters.search) {
        list = list.filter(
          flight =>
            flight.id.toLowerCase().includes(state.filters.search.toLowerCase()) ||
            flight.airlineName
              ?.toLowerCase()
              .includes(state.filters.search.toLowerCase())
        );
      }
      if (!state.filters.showInactive) {
        list = list.filter(flight => !flight.isDeleted);
      }
      return list;
    },

    currentViewLabel(state): string {
      if (state.tripMode.type === 'one-way') return 'Available Flights';
      return state.currentView === 'departure'
        ? 'Departure Flights'
        : 'Return Flights';
    },

    selectedSummary(state): string {
      const dep = state.tripMode.departureFlight;
      const ret = state.tripMode.returnFlight;

      if (state.tripMode.type === 'one-way') {
        return dep
          ? `Departure: ${dep.originCity} → ${dep.destinationCity}`
          : 'No flight selected yet.';
      } else {
        if (!dep && !ret) return 'No flights selected yet.';
        if (dep && !ret)
          return `Departure: ${dep.originCity} → ${dep.destinationCity}`;
        if (dep && ret)
          return `Departure: ${dep.originCity} → ${dep.destinationCity} | Return: ${ret.originCity} → ${ret.destinationCity}`;
      }
      return 'No flights selected yet.';
    },
  },

  
  actions: {
    async fetchFlights(isReturn = false, overrideParams: any = null) {
      if (isReturn) this.loadingReturn = true;
      else this.loadingDeparture = true;

      this.error = null;

      try {
        const params: any = overrideParams || {
          search: this.filters.search || undefined,
          isDeleted: this.filters.showInactive || undefined,
        };

        if (!overrideParams) {
          if (this.filters.origin) params.origin = this.filters.origin.split(' - ')[0];
          if (this.filters.destination)
            params.destination = this.filters.destination.split(' - ')[0];
            // params.isDeleted = this.filters.showActiveOnly ? false : undefined;
        }

        const response = await axios.get<CommonResponseInterface<Flight[]>>(`${API_BASE_URL}/flights/all`, { params });

        if (isReturn) {
          this.returnFlights = response.data.data;
        } else {
          this.departureFlights = response.data.data;
        }
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to load flights';
        this.error = message;
        toast.error(message);
      } finally {
        if (isReturn) this.loadingReturn = false;
        else this.loadingDeparture = false;
      }
    },

    async fetchAirports() {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get<Airport[]>(`${API_BASE_URL}/airports`);
        this.airports = response.data;
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to fetch airports';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },


    async createFlight(payload: FlightCreateRequest): Promise<string | null> {
      this.loading = true;
      this.error = null;

      try {
        const res = await axios.post(`${API_BASE_URL}/flights/create`, payload);

        const id = res.data?.data?.id; // AMBIL ID DARI BACKEND

        if (!id) {
          toast.error("Flight created but no ID returned");
          return null;
        }

        toast.success("Flight created successfully!");
        return id;

      } catch (err: any) {
        let message = err.response?.data?.message || err.message || "Failed to create flight";
        this.error = message;
        toast.error(message);
        return null;

      } finally {
        this.loading = false;
      }
    },


    

    async fetchFlightById(id: string) {
      this.loading = true;
      this.error = null;
      this.currentFlight = null;
      try {
        const response = await axios.get<CommonResponseInterface<FlightDetail>>(`${API_BASE_URL}/flights/${id}`);
        this.currentFlight = response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to fetch flight';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    async updateFlight(id: string, payload: FlightCreateRequest): Promise<boolean> {
      this.loading = true;
      this.error = null;
      try {
        await axios.put(`${API_BASE_URL}/flights/${id}/update`, payload);
        toast.success('Flight updated successfully!');
        return true;

      } catch (err: any) {
        console.error(err);
        let message = 'Failed to update flight';
        if (err.response && err.response.data && err.response.data.message) {
          message = err.response.data.message;
        } else if (err.message) {
          message = err.message;
        }
        
        this.error = message;
        toast.error(message);
        return false;
      } finally {
        this.loading = false;
      }
    },

    async cancelFlightById(id: string) {
      this.loading = true;
      this.error = null;
      try {
        await axios.post(`${API_BASE_URL}/flights/${id}/delete`);
        
        toast.success('Flight cancelled successfully!');
        await this.fetchFlights(); 
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to cancel flight';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    async selectDepartureFlight(flight: Flight) {
      this.tripMode.departureFlight = flight;
      if (this.tripMode.type === 'round-trip') {
        const tempParams = {
          origin: flight.destinationAirportCode,
          destination: flight.originAirportCode,
          departureTime_gte: flight.arrivalTime 
        };
        await this.fetchFlights(true, tempParams); 
        
        if (this.returnFlights.length > 0) {
          this.currentView = 'return';
          toast.success('Departure selected! Now select your return flight.');
        } else {
          this.tripMode.departureFlight = null;
          toast.error(
            'No available return flights for this route. Please select another departure flight.'
          );
        }
      } else {
        toast.success('Flight selected!');
      }
    },

    selectReturnFlight(flight: Flight) {
      this.tripMode.returnFlight = flight;
    },

    resetFilters() {
      this.filters = {
        origin: '',
        destination: '',
        airline: '',
        status: '',
        search: '',
        showInactive: false
      };
    },

    resetTripMode() {
      this.tripMode = {
        type: 'one-way',
        departureFlight: null,
        returnFlight: null
      };
      this.currentView = 'departure';
      this.returnFlights = [];
    },

    switchTripMode(mode: 'one-way' | 'round-trip') {
      this.tripMode.type = mode;
      this.tripMode.departureFlight = null;
      this.tripMode.returnFlight = null;
      this.currentView = 'departure';
      this.returnFlights = [];
    },

    async fetchReminders(interval: number = 3) { // 3 jam sebagai default
      this.loadingReminders = true;
      const token = localStorage.getItem('token');
      if (!token) { 
        this.loadingReminders = false; 
        return; 
      }

      try {
        // Endpoint Backend: /flights/reminder?interval=X
        const response = await axios.get<CommonResponseInterface<FlightReminder[]>>(
          `${API_BASE_URL}/flights/reminder`, 
          // MENGIRIM PARAMETER INTERVAL
          { params: { interval }, 
            headers: { Authorization: `Bearer ${token}` } // Tambahkan token auth
          }
        );
        this.reminders = response.data.data;
      } catch (err: any) {
        console.error("Failed to fetch reminders", err);
      } finally {
        this.loadingReminders = false;
      }
    },
  },
});