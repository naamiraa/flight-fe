import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { Bill, BillFilters, PayBillRequest } from '@/interfaces/bill.interface';
import { useAuthStore } from './auth.store';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const useBillStore = defineStore('bill', {
  state: () => ({
    bills: [] as Bill[],
    currentBill: null as Bill | null,
    loading: false,
    error: null as string | null,
    filters: {
        status: '',
        customerId: '',
        serviceName: '',
        sort: ''
    } as BillFilters
  }),

  actions: {
    async fetchBills(manualFilters: BillFilters | null = null) {
      this.loading = true;
      this.error = null;
      
      const authStore = useAuthStore();
      const token = localStorage.getItem('token');
      
      if (!token || !authStore.user) {
        this.loading = false;
        return;
      }

      try {
        const userRole = authStore.user.role;
        
        const params: any = { ...this.filters, ...(manualFilters || {}) };
        
        let endpoint = '';

        if (userRole === 'Customer') {
          endpoint = '/bill/customer';
          params.customerId = authStore.user.id; 
          delete params.serviceName; 
          // Note: params.sort, params.status otomatis ikut dari ...this.filters

        } else if (userRole === 'Superadmin') {
          endpoint = '/bill'; 
          // Superadmin pake semua filter (customerId, serviceName, status)
          delete params.sort; // Superadmin ga ada fitur sort di PBI ini

        } else {
          // Vendor / Service
          let serviceName = '';
          if (userRole === 'FlightAirline') serviceName = 'FLIGHT';
          if (userRole === 'AccomodationOwner') serviceName = 'ACCOMMODATION';
          if (userRole === 'RentalVendor') serviceName = 'VEHICLE_RENTAL';
          // ... service lain
          
          if (serviceName) {
            endpoint = `/bill/service/${serviceName}`;
            // Service cuma butuh status & customerId
            delete params.serviceName;
            delete params.sort;
          } else {
            this.bills = [];
            return;
          }
        }

        // Bersihkan params kosong (string kosong)
        Object.keys(params).forEach(key => {
            if (params[key] === '' || params[key] === null || params[key] === undefined) {
                delete params[key];
            }
        });

        const response = await axios.get<CommonResponseInterface<Bill[]>>(`${API_BASE_URL}${endpoint}`, { 
            params,
            headers: { Authorization: `Bearer ${token}` }
        });
        
        this.bills = response.data.data;

      } catch (err: any) {
        const msg = err.response?.data?.message || 'Gagal mengambil data tagihan';
        this.error = msg;
        toast.error(msg);
      } finally {
        this.loading = false;
      }
    },
    resetFilters() {
        this.filters = { status: '', customerId: '', serviceName: '', sort: '' };
    },

    async fetchBillById(id: string) {
      this.loading = true;
      this.error = null;
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const response = await axios.get<CommonResponseInterface<Bill>>(`${API_BASE_URL}/bill/detail/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        this.currentBill = response.data.data;
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Gagal mengambil detail tagihan';
        this.error = msg;
        toast.error(msg);
      } finally {
        this.loading = false;
      }
    },

    async payBill(billId: string, couponCode?: string) {
      this.loading = true;
      const token = localStorage.getItem('token');
      try {
        const payload: PayBillRequest = { couponCode };
        
        await axios.post(`${API_BASE_URL}/bill/${billId}/pay`, payload, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        
        toast.success('Pembayaran Berhasil! 🎉');
        await this.fetchBillById(billId);
        return true;

      } catch (err: any) {
        const msg = err.response?.data?.message || 'Pembayaran Gagal';
        toast.error(msg);
        return false;
      } finally {
        this.loading = false;
      }
    }
  }
});