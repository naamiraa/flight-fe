import { defineStore } from 'pinia';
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

export const useBookingStore = defineStore('booking', {

  state: () => ({
    bookings: [] as Booking[],
    currentBooking: null as BookingDetail | null,
    // flightForBooking: null as FlightDetail | null,

    departureFlight: null as FlightDetail | null,
    returnFlight: null as FlightDetail | null,


    availableSeats: [] as Seat[],
    loading: false,
    loadingAction: false,
    error: null as string | null,
    filters: {
      flightNumber: '',
      status: '',
      email: '',
      search: '',
      showActiveOnly: true
    } as BookingFilters,
    stats: {
      totalBookings: 0,
      paidBookings: 0,
      unpaidBookings: 0,
    } as BookingStats,
  }),


  getters: {
  },

 
  actions: {
    async fetchBookings() {
      this.loading = true;
      this.error = null;
      try {
        const params: any = {
          search: this.filters.search || undefined,
          // isDeleted: this.filters.showInactive || undefined
        };
        if (this.filters.flightNumber) params.flightNumber = this.filters.flightNumber;
        if (this.filters.email) params.email = this.filters.email;
        if (this.filters.status) {
          const statusMap: any = { 'Unpaid': 1, 'Paid': 2, 'Cancelled': 3, 'Rescheduled': 4 };
          params.status = statusMap[this.filters.status];
        }
        params.isDeleted = this.filters.showActiveOnly ? false : undefined;

        const response = await axios.get(`${API_BASE_URL}/bookings/all`, { params });
        this.bookings = response.data.data;

        this.stats = {
          totalBookings: this.bookings.length,
          paidBookings: this.bookings.filter(b => b.status === 'Paid').length,
          unpaidBookings: this.bookings.filter(b => b.status === 'Unpaid').length,
        };

        toast.success('Bookings loaded successfully!');
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to load bookings';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    async fetchBookingById(id: string) {
      this.loading = true;
      this.error = null;
      this.currentBooking = null;
      try {
        const response = await axios.get<CommonResponseInterface<BookingDetail>>(`${API_BASE_URL}/bookings/${id}`);
        this.currentBooking = response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to fetch booking details';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    async createBooking(data: BookingCreateRequest): Promise<BookingDetail | null> {
      this.loadingAction = true;
      this.error = null;
      try {
        const response = await axios.post<CommonResponseInterface<BookingDetail>>(`${API_BASE_URL}/bookings/create`, data);
        toast.success(response.data.message || 'Booking created successfully!');
        
        await this.fetchBookings(); 
        
        return response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to create booking';
        this.error = message;
        toast.error(message);
        return null;
      } finally {
        this.loadingAction = false;
      }
    },

    async updateBooking(id: string, data: BookingUpdateRequest): Promise<BookingDetail | null> {
      this.loadingAction = true;
      this.error = null;
      try {
        const response = await axios.put<CommonResponseInterface<BookingDetail>>(`${API_BASE_URL}/bookings/${id}/update`, data);
        toast.success(response.data.message || 'Booking updated successfully!');
        
        if (this.currentBooking && this.currentBooking.id === id) {
          this.currentBooking = response.data.data;
        }
        
        return response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to update booking';
        this.error = message;
        toast.error(message);
        return null;
      } finally {
        this.loadingAction = false;
      }
    },

    async cancelBooking(id: string): Promise<boolean> {
      this.loadingAction = true;
      this.error = null;
      try {
        const response = await axios.post<CommonResponseInterface<any>>(`${API_BASE_URL}/bookings/${id}/delete`);
        toast.success(response.data.message || 'Booking cancelled successfully!');
        
        await this.fetchBookings(); 
        
        return true;
      } catch (err: any) {
        const message = err.response?.data?.message || 'Failed to cancel booking';
        this.error = message;
        toast.error(message);
        return false;
      } finally {
        this.loadingAction = false;
      }
    },

    async fetchDepartureFlight(id: string) {
      this.loading = true;
      this.error = null;
      this.departureFlight = null;
      try {
        const response = await axios.get<CommonResponseInterface<FlightDetail>>(`${API_BASE_URL}/flights/${id}`);
        this.departureFlight = response.data.data; 
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to load flight data for booking';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    async fetchReturnFlight(id: string) {
      this.loading = true;
      this.error = null;
      this.returnFlight = null;
      try {
        const response = await axios.get<CommonResponseInterface<FlightDetail>>(`${API_BASE_URL}/flights/${id}`);
        this.returnFlight = response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to load flight data for booking';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },



    async fetchAvailableSeats(classFlightId: number) {
      this.loading = true;
      this.error = null;
      this.availableSeats = [];
      try {
        const response = await axios.get<CommonResponseInterface<Seat[]>>(`${API_BASE_URL}/seats/available/${classFlightId}`);
        this.availableSeats = response.data.data;
      } catch (err: any) {
        const message = err.response?.data?.message || err.message || 'Failed to load available seats';
        this.error = message;
        toast.error(message);
      } finally {
        this.loading = false;
      }
    },

    resetFilters() {
      this.filters = {
        flightNumber: '',
        status: '',
        email: '',
        search: '',
        showActiveOnly: false
      };

    },
  }
  
});