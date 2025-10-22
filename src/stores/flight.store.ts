import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { getAllFlights } from '@/services/flight.service';
import type { Flight, FlightFilters, TripMode } from '@/interfaces/flight.interface';
import { toast } from 'vue-sonner';

export const useFlightStore = defineStore('flight', () => {
  const departureFlights = ref<Flight[]>([]);
  const returnFlights = ref<Flight[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const loadingDeparture = ref(false);
  const loadingReturn = ref(false);

  const currentView = ref<'departure' | 'return'>('departure');

  // mode trip
  const tripMode = ref<TripMode>({
    type: 'one-way',
    departureFlight: null,
    returnFlight: null
  });

  // filter penerbangan
  const filters = ref<FlightFilters>({
    origin: '',
    destination: '',
    airline: '',
    status: '',
    search: '',
    showInactive: false
  });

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

  // Filtered flights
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

  // ambil data flights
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

      const response = await getAllFlights(params);

      if (isReturn) {
        returnFlights.value = response.data;
      } else {
        departureFlights.value = response.data;
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to load flights';
    } finally {
      if (isReturn) loadingReturn.value = false;
      else loadingDeparture.value = false;
    }
  };


  // // pilih departure flight
  // const selectDepartureFlight = async (flight: Flight) => {
  //   tripMode.value.departureFlight = flight;

  //   if (tripMode.value.type === 'round-trip') {
  //     const tempParams = {
  //       origin: flight.destinationAirportCode,
  //       destination: flight.originAirportCode,
  //     };

  //     await fetchFlights(true, tempParams);

  //     if (returnFlights.value.length > 0) {
  //       currentView.value = 'return';
  //       toast.success('Departure selected! Now select your return flight.');
  //     } else {
  //       toast.info('No matching return flights found.');
  //     }
  //   } else {
  //     toast.success('Flight selected!');
  //   }
  // };

  // pilih departure flight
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
      // kalau gak ada return flight yang cocok, reset pilihan
      tripMode.value.departureFlight = null;
      toast.error(
        'No available return flights for this route. Please select another departure flight.'
      );
    }
  } else {
    toast.success('Flight selected!');
  }
};



  // pilih return flight
  const selectReturnFlight = (flight: Flight) => {
    tripMode.value.returnFlight = flight;
    // toast.success('Return flight selected!');
  };

  //reset filter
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

  // reset trip mode
  const resetTripMode = () => {
    tripMode.value = {
      type: 'one-way',
      departureFlight: null,
      returnFlight: null
    };
    currentView.value = 'departure';
    returnFlights.value = [];
  };

  // ganti mode trip
  const switchTripMode = (mode: 'one-way' | 'round-trip') => {
    tripMode.value.type = mode;
    tripMode.value.departureFlight = null;
    tripMode.value.returnFlight = null;
    currentView.value = 'departure';
    returnFlights.value = [];
  };

  const currentViewLabel = computed(() => {
    if (tripMode.value.type === 'one-way') return 'Available Flights';
    return currentView.value === 'departure'
      ? 'Departure Flights'
      : 'Return Flights';
  });

  // ringkasan flight yg dipilih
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
  });

  return {
    // state
    departureFlights,
    returnFlights,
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

    // computed
    canProceedToBooking,

    // actions
    fetchFlights,
    selectDepartureFlight,
    selectReturnFlight,
    resetFilters,
    resetTripMode,
    switchTripMode
  };
});
