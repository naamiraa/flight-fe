<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { useBillStore } from '@/stores/bill.store';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'vue-router';



const billStore = useBillStore();
const authStore = useAuthStore();
const router = useRouter();
const getStatusString = (status: number) => {
    if (status === 1) return 'PAID';
    if (status === 0) return 'UNPAID';
    return 'UNKNOWN';
};

// Cek Role
const role = computed(() => authStore.user?.role || '');
const isCustomer = computed(() => role.value === 'Customer');
const isSuperadmin = computed(() => role.value === 'Superadmin');
const isService = computed(() => !isCustomer.value && !isSuperadmin.value);



const formatCurrency = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
};


const handleSearch = () => {
  billStore.fetchBills();
};

const handleReset = () => {
  billStore.resetFilters();
  billStore.fetchBills();
};

onMounted(() => {
  billStore.fetchBills();
});

const viewDetail = (id: string) => {
  router.push(`/bills/${id}`);
};
</script>

<template>
  <div class="min-h-screen bg-slate-50 pb-20">
    <!-- Header -->
    <div class="bg-blue-600 text-white py-8 px-6 shadow-md">
      <div class="max-w-7xl mx-auto">
        <h1 class="text-3xl font-bold">Daftar Tagihan</h1>
        <p class="text-blue-100 mt-1">
          {{ isCustomer ? 'Riwayat tagihan layanan Anda' : 'Kelola tagihan sistem' }}
        </p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-6 -mt-8">
      <div class="bg-white rounded-xl shadow-lg p-6 min-h-[400px]">
        
        <!-- === FILTER SECTION (DINAMIS) === -->
        <div class="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-6">
          <div class="flex flex-wrap gap-4 items-end">
            
            <!-- 1. Filter Status (Semua Role Punya) -->
            <div class="flex-1 min-w-[150px]">
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
              <select v-model="billStore.filters.status" class="w-full px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 text-sm">
                  <option value="">Semua Status</option>
                  <option value="0">UNPAID</option>
                  <option value="1">PAID</option>
              </select>
            </div>

            <!-- 2. Filter Customer ID (Hanya Admin & Service) -->
            <div v-if="!isCustomer" class="flex-1 min-w-[200px]">
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Cari Customer ID</label>
              <input 
                v-model="billStore.filters.customerId" 
                type="text" 
                placeholder="Masukkan ID Pelanggan..." 
                class="w-full px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 text-sm"
              >
            </div>

            <!-- 3. Filter Service Name (Hanya Admin) -->
            <div v-if="isSuperadmin" class="flex-1 min-w-[150px]">
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Layanan</label>
              <select v-model="billStore.filters.serviceName" class="w-full px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 text-sm">
                <option value="">Semua Layanan</option>
                <option value="FLIGHT">Flight</option>
                <option value="ACCOMMODATION">Accommodation</option>
                <option value="INSURANCE">Insurance</option>
                <option value="VEHICLE_RENTAL">Vehicle Rental</option>
                <!-- Tambah service lain -->
              </select>
            </div>

            <!-- 4. Sorting (Hanya Customer) -->
            <div v-if="isCustomer" class="flex-1 min-w-[150px]">
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Urutkan</label>
              <select v-model="billStore.filters.sort" class="w-full px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 text-sm">
                <option value="">Default</option>
                <option value="createdAt,desc">Terbaru Dibuat</option>
                <option value="serviceName,asc">Nama Layanan</option>
              </select>
            </div>

            <!-- Buttons -->
            <div class="flex gap-2">
              <button @click="handleReset" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-sm font-bold transition">
                Reset
              </button>
              <button @click="handleSearch" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition shadow-md">
                Terapkan Filter
              </button>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="billStore.loading" class="text-center py-20">
          <div class="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p class="text-slate-500">Memuat data tagihan...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="billStore.bills.length === 0" class="text-center py-20 bg-slate-50 rounded-lg border border-dashed border-slate-300">
          <p class="text-slate-500 font-medium">Tidak ada tagihan ditemukan.</p>
        </div>

        <div v-else class="overflow-x-auto rounded-lg border border-slate-200">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-100 text-slate-600 font-semibold text-xs uppercase">
              <tr>
                <th class="p-4">ID Tagihan</th>
                
                <th v-if="!isCustomer" class="p-4">Pelanggan</th>
                
                <th class="p-4">Layanan</th>
                <th v-if="!isSuperadmin" class="p-4">Deskripsi</th>
                <th class="p-4 text-right">Jumlah</th>
                <th class="p-4 text-center">Status</th>
                <th class="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="text-sm text-slate-700 divide-y divide-slate-200 bg-white">
              <tr v-for="bill in billStore.bills" :key="bill.billId" class="hover:bg-slate-50 transition">
                <td class="p-4 font-mono text-xs text-slate-500">{{ bill.billId.substring(0, 8) }}...</td>
                
                <!-- Isi Kolom Customer -->
                <td v-if="!isCustomer" class="p-4 text-xs font-medium text-slate-600">
                    {{ bill.customerId }}
                </td>

                <td class="p-4">
                  <span class="inline-block px-2 py-1 rounded text-xs font-bold bg-blue-100 text-blue-700">
                    {{ bill.serviceName }}
                  </span>
                </td>
                <td v-if="!isSuperadmin" class="p-4 font-medium text-slate-900">{{ bill.description }}</td>
                <td class="p-4 text-right font-bold text-slate-900">{{ formatCurrency(bill.amount) }}</td>
                <td class="p-4 text-center">
                    <span v-if="bill.status === 1" class="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                        PAID
                    </span>
                    <span v-else class="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                        UNPAID
                    </span>
                </td>
                <td class="p-4 text-center">
                  <button @click="viewDetail(bill.billId)" class="text-blue-600 hover:text-blue-800 font-bold text-xs border border-blue-200 hover:border-blue-400 px-3 py-1 rounded transition">
                    Detail
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  </div>
</template>