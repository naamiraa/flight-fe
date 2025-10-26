import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Flight, FlightFilters, TripMode, FlightCreateRequest, FlightDetail } from '@/interfaces/flight.interface';
import type { Airport } from '@/interfaces/airport.interface';
import { toast } from 'vue-sonner';
import axios from 'axios';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'; 

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const useFlightStore = defineStore('flight', () => {
  const departureFlights = ref<Flight[]>([]);
  const returnFlights = ref<Flight[]>([]);
  const loadingDeparture = ref(false);
  const loadingReturn = ref(false);
  const error = ref<string | null>(null);
  const currentView = ref<'departure' | 'return'>('departure');
  const tripMode = ref<TripMode>({
    type: 'one-way',
    departureFlight: null,
    returnFlight: null
  });
  const filters = ref<FlightFilters>({
    origin: '',
    destination: '',
    airline: '',
    status: '',
    search: '',
    showInactive: false
  });

  const airports = ref<Airport[]>([]);
  const currentFlight = ref<FlightDetail | null>(null); 
  const loading = ref(false); 



  const flights = computed(() => {
    return currentView.value === 'departure'
      ? departureFlights.value
      : returnFlights.value;
  });

  const canProceedToBooking = computed(() => {
    if (tripMode.value.type === 'one-way') {
      return tripMode.value.departureFlight !== null;
    } else {
      return (
        tripMode.value.departureFlight !== null &&
        tripMode.value.returnFlight !== null
      );
    }
  });

  const filteredFlights = computed(() => {
    let list = flights.value;
    if (filters.value.origin) {
      list = list.filter(flight =>
        flight.originAirportCode
          .toLowerCase()
          .includes(filters.value.origin.toLowerCase())
      );
    }
    if (filters.value.destination) {
      list = list.filter(flight =>
        flight.destinationAirportCode
          .toLowerCase()
          .includes(filters.value.destination.toLowerCase())
      );
    }
    if (filters.value.airline) {
      list = list.filter(flight =>
        flight.airlineName
          ?.toLowerCase()
          .includes(filters.value.airline.toLowerCase())
      );
    }
    if (filters.value.status) {
      list = list.filter(flight => flight.status === filters.value.status);
    }
    if (filters.value.search) {
      list = list.filter(
        flight =>
          flight.id.toLowerCase().includes(filters.value.search.toLowerCase()) ||
          flight.airlineName
            ?.toLowerCase()
            .includes(filters.value.search.toLowerCase())
      );
    }
    if (!filters.value.showInactive) {
      list = list.filter(flight => !flight.isDeleted);
    }
    return list;
  });

  const currentViewLabel = computed(() => {
    if (tripMode.value.type === 'one-way') return 'Available Flights';
    return currentView.value === 'departure'
      ? 'Departure Flights'
      : 'Return Flights';
  });

  const selectedSummary = computed(() => {
    const dep = tripMode.value.departureFlight;
    const ret = tripMode.value.returnFlight;

    if (tripMode.value.type === 'one-way') {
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
  });


  const fetchFlights = async (isReturn = false, overrideParams: any = null) => {
    if (isReturn) loadingReturn.value = true;
    else loadingDeparture.value = true;

    error.value = null;

    try {
      const params: any = overrideParams || {
        search: filters.value.search || undefined,
        isDeleted: filters.value.showInactive || undefined,
      };

      if (!overrideParams) {
        if (filters.value.origin) params.origin = filters.value.origin.split(' - ')[0];
        if (filters.value.destination)
          params.destination = filters.value.destination.split(' - ')[0];
      }

      const response = await axios.get<CommonResponseInterface<Flight[]>>(`${API_BASE_URL}/flights/all`, { params });

      if (isReturn) {
        returnFlights.value = response.data.data;
      } else {
        departureFlights.value = response.data.data;
      }
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to load flights';
      error.value = message;
      toast.error(message);
    } finally {
      if (isReturn) loadingReturn.value = false;
      else loadingDeparture.value = false;
    }
  };


  async function fetchAirports() {
    loading.value = true;
    error.value = null;
    try {
      const response = await axios.get<Airport[]>(`${API_BASE_URL}/airports`);
      airports.value = response.data;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to fetch airports';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  }


  async function createFlight(payload: FlightCreateRequest): Promise<boolean> {
    loading.value = true;
    error.value = null;
    try {
      await axios.post(`${API_BASE_URL}/flights/create`, payload);
      toast.success('Flight created successfully!');
      return true;

    } catch (err: any) {
      console.error(err);
      let message = 'Failed to create flight';
      if (err.response && err.response.data && err.response.data.message) {
        message = err.response.data.message;
      } else if (err.message) {
        message = err.message;
      }
      
      error.value = message;
      toast.error(message);
      return false;
    } finally {
      loading.value = false;
    }
  }


  async function fetchFlightById(id: string) {
    loading.value = true;
    error.value = null;
    currentFlight.value = null;
    try {
      const response = await axios.get<CommonResponseInterface<FlightDetail>>(`${API_BASE_URL}/flights/${id}`); // <-- Ganti ke FlightDetail
      currentFlight.value = response.data.data;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to fetch flight';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  }


  async function updateFlight(id: string, payload: FlightCreateRequest): Promise<boolean> {
    loading.value = true;
    error.value = null;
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
      
      error.value = message;
      toast.error(message);
      return false;
    } finally {
      loading.value = false;
    }
  }



// Inside cancelFlightById in flight.store.ts

  const cancelFlightById = async (id: string) => {
    loading.value = true;
    error.value = null;
    try {
      await axios.post(`${API_BASE_URL}/flights/${id}/delete`);
      
      toast.success('Flight cancelled successfully!');
      await fetchFlights(); 
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to cancel flight';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };


  const selectDepartureFlight = async (flight: Flight) => {
    tripMode.value.departureFlight = flight;
    if (tripMode.value.type === 'round-trip') {
      const tempParams = {
        origin: flight.destinationAirportCode,
        destination: flight.originAirportCode,
      };
      await fetchFlights(true, tempParams); 
      if (returnFlights.value.length > 0) {
        currentView.value = 'return';
        toast.success('Departure selected! Now select your return flight.');
      } else {
        tripMode.value.departureFlight = null;
        toast.error(
          'No available return flights for this route. Please select another departure flight.'
        );
      }
    } else {
      toast.success('Flight selected!');
    }
  };

  const selectReturnFlight = (flight: Flight) => {
    tripMode.value.returnFlight = flight;
  };

  const resetFilters = () => {
    filters.value = {
      origin: '',
      destination: '',
      airline: '',
      status: '',
      search: '',
      showInactive: false
    };
  };

  const resetTripMode = () => {
    tripMode.value = {
      type: 'one-way',
      departureFlight: null,
      returnFlight: null
    };
    currentView.value = 'departure';
    returnFlights.value = [];
  };

  const switchTripMode = (mode: 'one-way' | 'round-trip') => {
    tripMode.value.type = mode;
    tripMode.value.departureFlight = null;
    tripMode.value.returnFlight = null;
    currentView.value = 'departure';
    returnFlights.value = [];
  };

  return {
    departureFlights,
    returnFlights,
    airports, 
    currentFlight,
    flights,
    filteredFlights,
    loading, 
    error,
    filters,
    tripMode,
    currentView,
    currentViewLabel,
    selectedSummary,
    loadingDeparture, 
    loadingReturn, 

    canProceedToBooking,

    fetchFlights,
    fetchAirports, 
    createFlight, 
    fetchFlightById, 
    updateFlight,
    cancelFlightById,
    selectDepartureFlight,
    selectReturnFlight,
    resetFilters,
    resetTripMode,
    switchTripMode
  };
});