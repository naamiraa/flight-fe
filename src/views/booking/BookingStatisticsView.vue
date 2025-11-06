<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useStatisticsStore } from '@/stores/statistics.store';
import { storeToRefs } from 'pinia';
import VButton from '@/components/common/VButton.vue';
import VSelect from '@/components/common/VSelect.vue';

// Import Chart.js dan komponen vue-chartjs
import { Bar, Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Colors
} from 'chart.js';

// Daftarkan komponen Chart.js
ChartJS.register(
  Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Colors
);

const router = useRouter();
const store = useStatisticsStore();
const { stats, loading } = storeToRefs(store);

const chartType = ref<'bar' | 'line'>('bar');
const currentYear = new Date().getFullYear();

// --- State untuk Filters ---
const selectedMonth = ref(new Date().getMonth() + 1); // +1 karena getMonth() 0-11
const selectedYear = ref(currentYear);
const years = ref(Array.from({ length: 5 }, (_, i) => currentYear - i)); // 5 tahun terakhir
const months = ref([
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
]);

// --- Ambil Data Saat Komponen Dimuat ---
onMounted(() => {
  store.fetchBookingStats(selectedMonth.value, selectedYear.value);
});

// --- Fungsi untuk Refresh Data ---
const handleRefresh = () => {
  store.fetchBookingStats(selectedMonth.value, selectedYear.value);
};

// --- Computed Property untuk Chart Data ---
const chartData = computed(() => {
  if (!stats.value?.revenueChartData) {
    return { labels: [], datasets: [] };
  }
  
  const labels = stats.value.revenueChartData.map(item => item.flightId);
  const data = stats.value.revenueChartData.map(item => item.totalRevenue);

  return {
    labels,
    datasets: [
      {
        label: 'Total Revenue',
        backgroundColor: '#3b82f6', // Biru
        borderColor: '#3b82f6',
        data,
      }
    ]
  };
});

// Opsi untuk Chart
const chartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
});
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-7xl mx-auto px-8 py-6">
        <div class="flex items-center gap-3">
          <button
            @click="router.push('/bookings')"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-gray-900 mb-1">Booking Statistics</h1>
            <p class="text-gray-600">Flight booking revenue and performance analytical dashboard</p>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-8 py-8">
      <div class="mb-6 bg-white rounded-xl shadow-sm border-2 border-gray-200 p-5 flex items-center gap-4">
        <VSelect
          v-model="selectedMonth"
          :options="months"
          placeholder="Select Month"
          icon="📅"
          class="flex-1"
        />
        <VSelect
          v-model="selectedYear"
          :options="years"
          placeholder="Select Year"
          icon="📅"
          class="flex-1"
        />
        <VButton
          variant="primary"
          icon="🔄"
          @click="handleRefresh"
          :disabled="loading"
        >
          {{ loading ? 'Refreshing...' : 'Refresh' }}
        </VButton>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-32">
        <div class="text-center">
          <div class="text-7xl mb-4 animate-bounce">📊</div>
          <p class="text-gray-600 font-medium text-lg">Loading statistics...</p>
        </div>
      </div>

      <div v-else-if="stats" class="space-y-6">
        <p class="text-lg font-semibold text-gray-700">
          Showing data for: <span class="text-blue-600">{{ stats.period }}</span>
        </p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
            <p class="text-sm text-gray-600 mb-1">Total Bookings</p>
            <p class="text-4xl font-bold text-gray-900">{{ stats.totalBookings }}</p>
            <p class="text-xs text-gray-500 mt-2">All flights in period</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
            <p class="text-sm text-gray-600 mb-1">Total Revenue</p>
            <p class="text-4xl font-bold text-blue-600">Rp {{ stats.totalRevenue.toLocaleString('id-ID') }}</p>
            <p class="text-xs text-gray-500 mt-2">Potential earnings (Paid + Unpaid)</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
            <p class="text-sm text-gray-600 mb-1">Top Performer</p>
            <p class="text-4xl font-bold text-gray-900">{{ stats.topPerformingFlight }}</p>
            <p class="text-xs text-gray-500 mt-2">By booking count</p>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-bold text-gray-900">Revenue Analysis</h2>
            <div class="flex items-center gap-2">
              <VButton 
                :variant="chartType === 'bar' ? 'primary' : 'secondary'"
                size="sm"
                @click="chartType = 'bar'"
              >
                Bar
              </VButton>
              <VButton
                :variant="chartType === 'line' ? 'primary' : 'secondary'"
                size="sm"
                @click="chartType = 'line'"
              >
                Line
              </VButton>
            </div>
          </div>

          <div class="h-96">
            <Bar
              v-if="chartType === 'bar' && stats.revenueChartData.length > 0"
              :data="chartData"
              :options="chartOptions"
            />
            <Line
              v-if="chartType === 'line' && stats.revenueChartData.length > 0"
              :data="chartData"
              :options="chartOptions"
            />
            <div v-if="stats.revenueChartData.length === 0" class="flex items-center justify-center h-full">
              <p class="text-gray-500">No revenue data to display for this period.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>