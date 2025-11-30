<script setup lang="ts">
import { onMounted, ref, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useBookingStore } from '@/stores/booking.store.ts';
import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VSelect from '@/components/common/VSelect.vue';
import VToggle from '@/components/common/VToggle.vue';
import VBookingTable from '@/components/booking/VBookingTable.vue';
import VEmptyState from '@/components/airplane/VEmptyState.vue';
import { toast } from 'vue-sonner';

import { storeToRefs } from 'pinia';
import type { Booking } from '@/interfaces/booking.interface';
import VCancelBookingModal from '@/components/booking/VCancelBookingModal.vue';


import { useFlightStore } from "@/stores/flight.store"; 
import { useAuthStore } from "@/stores/auth.store";   
import VFlightReminderList from "@/components/flight/VFlightReminderList.vue"; 

const router = useRouter();
const bookingStore = useBookingStore();

const flightStore = useFlightStore(); 
const authStore = useAuthStore();    

const route = useRoute(); 

const defaultInterval = ref(3);
const isCustomer = computed(() => authStore.user?.role === 'Customer');

const { loadingAction } = storeToRefs(bookingStore);

const showCancelModal = ref(false);
const selectedBooking = ref<Booking | null>(null);


const isAdmin = computed(() => {
  const role = authStore.user?.role;
  return role === 'Superadmin' || role === 'FlightAirline';
});


const loadDataFromUrl = () => {
  bookingStore.resetFilters(); 

  const flightNumberQuery = route.query.flightNumber as string;
  if (flightNumberQuery) {
    bookingStore.filters.flightNumber = flightNumberQuery;
  }

  const searchQuery = route.query.search as string;
  if (searchQuery) {
    bookingStore.filters.search = searchQuery;
  }

  bookingStore.fetchBookings();
};


onMounted(() => {
  loadDataFromUrl();
  
  // Fetch Reminder (Khusus Customer)
  if (isCustomer.value) {
    flightStore.fetchReminders();
  }
});

// Watcher: Kalau URL berubah (misal diklik dari Reminder), jalankan loadDataFromUrl lagi
watch(
  () => route.query, 
  () => {
    loadDataFromUrl();
  }
);

const handleDetail = (id: string) => {
  router.push(`/bookings/${id}`);
};


const handleCancel = (id: string) => {
  const bookingToCancel = bookingStore.bookings.find(b => b.id === id);
  
  if (bookingToCancel) {
    selectedBooking.value = bookingToCancel;
    showCancelModal.value = true;
  } else {
    toast.error('Booking not found');
  }
};



const confirmCancel = async () => {
  if (selectedBooking.value) {
    await bookingStore.cancelBooking(selectedBooking.value.id);
    
    showCancelModal.value = false;
    selectedBooking.value = null; 
  }
};

const handleViewStatistics = () => {
  router.push('/statistics/booking');
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header Section -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-7xl mx-auto px-8 py-6">
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-gray-900 mb-1 tracking-tight">
              Flight Bookings
            </h1>
            <p class="text-gray-600">
              Manage all flight bookings and reservations
            </p>
          </div>
          
          <div class="flex items-center gap-4">
            
            <div v-if="isAdmin" class="flex items-center gap-6 px-6 py-3 bg-gray-50 rounded-lg border border-gray-200">
              <div class="text-center">
                <p class="text-xs text-gray-500 mb-1">Total Bookings</p>
                <p class="text-2xl font-bold text-gray-900">{{ bookingStore.stats.totalBookings }}</p>
              </div>
              <div class="w-px h-10 bg-gray-300"></div>
              <div class="text-center">
                <p class="text-xs text-gray-500 mb-1">Paid</p>
                <p class="text-2xl font-bold text-blue-600">{{ bookingStore.stats.paidBookings }}</p>
              </div>
              <div class="w-px h-10 bg-gray-300"></div>
              <div class="text-center">
                <p class="text-xs text-gray-500 mb-1">Unpaid</p>
                <p class="text-2xl font-bold text-yellow-600">{{ bookingStore.stats.unpaidBookings }}</p>
              </div>
            </div>
            
            <VButton
              v-if="isAdmin"
              variant="secondary"
              icon="📊"
              @click="handleViewStatistics"
            >
              View Statistics
            </VButton>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-8 py-8">
      <!-- Filters Section -->
      <section class="mb-8">
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center justify-between mb-5">
            <div class="flex items-center gap-2">
              <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
              <h2 class="text-lg font-bold text-gray-900">Filters & Search</h2>
            </div>
            <VButton
              variant="secondary"
              icon="🔄"
              size="sm"
              @click="bookingStore.resetFilters(); bookingStore.fetchBookings();"
            >
              Reset Filters
            </VButton>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <VInput
              v-model="bookingStore.filters.flightNumber"
              placeholder="Search by flight number..."
              icon="✈️"
            />
            
            <VSelect
              v-model="bookingStore.filters.status"
              :options="['Unpaid', 'Paid', 'Cancelled', 'Rescheduled']"
              placeholder="All Status"
            />
            
            <VInput
              v-model="bookingStore.filters.email"
              placeholder="Contact email..."
            />
            
            <div class="flex items-center">
              <VToggle
                v-if="isAdmin" 
                v-model="bookingStore.filters.showInactive"
                label="Show Inactive"
              />
            </div>
          </div>
          
          <div class="grid grid-cols-1 gap-4">
            <VInput
              v-model="bookingStore.filters.search"
              placeholder="Search booking ID, email, phone..."
            />
          </div>
          
          <div class="mt-4 pt-4 border-t border-gray-200">
            <VButton
              variant="primary"
              icon="🔍"
              @click="bookingStore.fetchBookings()"
              class="w-full"
            >
              Search Bookings
            </VButton>
          </div>
        </div>
      </section>

      <!-- Loading State -->
      <div v-if="bookingStore.loading" class="flex items-center justify-center py-32">
        <div class="text-center">
          <div class="text-7xl mb-4 animate-bounce">🎫</div>
          <p class="text-gray-600 font-medium text-lg">Loading bookings...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="bookingStore.error" class="max-w-2xl mx-auto">
        <div class="bg-red-50 border-2 border-red-200 rounded-xl p-8 text-center">
          <div class="text-6xl mb-4">⚠️</div>
          <h3 class="text-xl font-semibold text-red-900 mb-2">Failed to Load Bookings</h3>
          <p class="text-red-600 mb-6">{{ bookingStore.error }}</p>
          <VButton variant="primary" icon="🔄" @click="bookingStore.fetchBookings()">
            Try Again
          </VButton>
        </div>
      </div>

      <!-- Bookings Table or Empty State -->
      <section v-else>
        <VBookingTable
          v-if="bookingStore.bookings.length > 0"
          :bookings="bookingStore.bookings"
          @detail="handleDetail"
          @cancel="handleCancel"
        />
        
        <VEmptyState
          v-else
          title="No Bookings Found"
          description="We couldn't find any bookings matching your criteria. Try adjusting your filters."
          icon="🎫"
        />
      </section>


        <VCancelBookingModal
        :show="showCancelModal"
        :booking="selectedBooking"
        :loading="loadingAction"
        @close="showCancelModal = false"
        @confirm="confirmCancel"
      />

      
    <!-- REMINDER SECTION -->
    <div v-if="isCustomer" class="max-w-7xl mx-auto px-6 pb-12">
      <VFlightReminderList 
        :reminders="flightStore.reminders" 
        :loading="flightStore.loadingReminders"
        role="Customer"
        :interval="defaultInterval"
      />
    </div>


      <!-- Info Banner -->
      <section class="mt-8">
        <div class="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl p-6 flex items-start gap-4">
          <div class="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">
            💡
          </div>
          <div class="flex-1">
            <h3 class="font-semibold text-blue-900 mb-1 text-lg">Booking Management Tips</h3>
            <ul class="text-blue-700 text-sm space-y-1">
              <li>• Use filters to quickly find specific bookings by flight, status, or contact information</li>
              <li>• Bookings can only be cancelled if they are Unpaid or Paid status</li>
              <li>• Cancelled bookings will release seats back to the flight inventory</li>
              <li>• Click on detail to view complete booking information and passenger details</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>