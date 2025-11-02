import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { 
  Booking, 
  BookingFilters, 
  BookingStats, 
  BookingCreateRequest, 
  BookingDetail,
  BookingUpdateRequest
} from '@/interfaces/booking.interface';
import type { FlightDetail } from '@/interfaces/flight.interface';
import type { Seat } from '@/interfaces/seat.interface';
import { toast } from 'vue-sonner';

import axios from 'axios';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const useBookingStore = defineStore('booking', () => {
  const bookings = ref<Booking[]>([]); 
  const currentBooking = ref<BookingDetail | null>(null); 
  const flightForBooking = ref<FlightDetail | null>(null);
  const availableSeats = ref<Seat[]>([]); 


  const loading = ref(false); 
  const loadingAction = ref(false); 
  const error = ref<string | null>(null);
  
  const filters = ref<BookingFilters>({
    flightNumber: '',
    status: '',
    email: '',
    search: '',
    showInactive: false
  });

  const stats = ref<BookingStats>({
    totalBookings: 0,
    paidBookings: 0,
    unpaidBookings: 0,
  });

  // - ACTIONS -
  const fetchBookings = async () => {
    loading.value = true;
    error.value = null;
    try {
      const params: any = {
        search: filters.value.search || undefined,
        isDeleted: filters.value.showInactive || undefined
      };
      if (filters.value.flightNumber) params.flightNumber = filters.value.flightNumber;
      if (filters.value.email) params.email = filters.value.email;
      if (filters.value.status) {
        const statusMap: any = { 'Unpaid': 1, 'Paid': 2, 'Cancelled': 3, 'Rescheduled': 4 };
        params.status = statusMap[filters.value.status];
      }

      const response = await axios.get(`${API_BASE_URL}/bookings/all`, { params });
      bookings.value = response.data.data;

      stats.value = {
        totalBookings: bookings.value.length,
        paidBookings: bookings.value.filter(b => b.status === 'Paid').length,
        unpaidBookings: bookings.value.filter(b => b.status === 'Unpaid').length,
      };

      toast.success('Bookings loaded successfully!');
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to load bookings';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };

  const fetchBookingById = async (id: string) => {
    loading.value = true;
    error.value = null;
    currentBooking.value = null;
    try {
      const response = await axios.get<CommonResponseInterface<BookingDetail>>(`${API_BASE_URL}/bookings/${id}`);
      currentBooking.value = response.data.data;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to fetch booking details';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };

  const createBooking = async (data: BookingCreateRequest): Promise<BookingDetail | null> => {
    loadingAction.value = true;
    error.value = null;
    try {
      const response = await axios.post<CommonResponseInterface<BookingDetail>>(`${API_BASE_URL}/bookings/create`, data);
      toast.success(response.data.message || 'Booking created successfully!');
      await fetchBookings();
      return response.data.data; 
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to create booking';
      error.value = message;
      toast.error(message);
      return null;
    } finally {
      loadingAction.value = false;
    }
  };



  const updateBooking = async (id: string, data: BookingUpdateRequest): Promise<BookingDetail | null> => {
    loadingAction.value = true;
    error.value = null;
    try {
      const response = await axios.put<CommonResponseInterface<BookingDetail>>(`${API_BASE_URL}/bookings/${id}/update`, data);
      toast.success(response.data.message || 'Booking updated successfully!');
      
      // Update data di 'currentBooking' jika berhasil
      if (currentBooking.value && currentBooking.value.id === id) {
        currentBooking.value = response.data.data;
      }
      
      return response.data.data; 
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to update booking';
      error.value = message;
      toast.error(message);
      return null;
    } finally {
      loadingAction.value = false;
    }
  };





  const cancelBooking = async (id: string): Promise<boolean> => {
    loadingAction.value = true;
    error.value = null;
    try {
      const response = await axios.post<CommonResponseInterface<any>>(`${API_BASE_URL}/bookings/${id}/delete`);
      toast.success(response.data.message || 'Booking cancelled successfully!');
      
      await fetchBookings(); 
      
      return true;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to cancel booking';
      error.value = message;
      toast.error(message);
      return false;
    } finally {
      loadingAction.value = false;
    }
  };

  const fetchFlightForBooking = async (id: string) => {
    loading.value = true;
    error.value = null;
    flightForBooking.value = null;
    try {
      const response = await axios.get<CommonResponseInterface<FlightDetail>>(`${API_BASE_URL}/flights/${id}`);
      flightForBooking.value = response.data.data;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to load flight data for booking';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };

  const fetchAvailableSeats = async (classFlightId: number) => {
    loading.value = true;
    error.value = null;
    availableSeats.value = [];
    try {
      const response = await axios.get<CommonResponseInterface<Seat[]>>(`${API_BASE_URL}/seats/available/${classFlightId}`);
      availableSeats.value = response.data.data;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to load available seats';
      error.value = message;
      toast.error(message);
    } finally {
      loading.value = false;
    }
  };

  const resetFilters = () => {
    filters.value = {
      flightNumber: '',
      status: '',
      email: '',
      search: '',
      showInactive: false
    };
  };

  // --- RETURN ---
  return {
    // State
    bookings,
    currentBooking,
    flightForBooking,
    availableSeats,
    loading,
    loadingAction,
    error,
    filters,
    stats, 

    // Actions
    fetchBookings,
    fetchBookingById,
    createBooking,
    cancelBooking,
    updateBooking,
    fetchFlightForBooking,
    fetchAvailableSeats,
    resetFilters
  };
});
