<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import VButton from '@/components/common/VButton.vue';
import { useBookingStore } from '@/stores/booking.store';
import type { Booking } from '@/interfaces/booking.interface';
import { toast } from 'vue-sonner';
import { storeToRefs } from 'pinia';
import VCancelBookingModal from '@/components/booking/VCancelBookingModal.vue';

const router = useRouter();
const route = useRoute();
const bookingId = route.params.id as string;

const bookingStore = useBookingStore();


const { 
  currentBooking: booking, 
  loading,
  loadingAction
} = storeToRefs(bookingStore);


const { fetchBookingById, cancelBooking } = bookingStore;

const showCancelModal = ref(false); 


const canUpdate = computed(() => {
  if (!booking.value) return false;

  // 1. Cek status booking (TIDAK Boleh Cancelled/Rescheduled)
  const validBookingStatus = booking.value.status !== 'Cancelled' && 
                             booking.value.status !== 'Rescheduled';

  // 2. Cek status penerbangan (HANYA Boleh Scheduled/Delayed)
  const validFlightStatus = booking.value.flightStatus === 'Scheduled' || 
                            booking.value.flightStatus === 'Delayed';

  // Tombol update HANYA muncul jika KEDUA kondisi terpenuhi
  return validBookingStatus && validFlightStatus;
});




const canCancel = computed(() => {
  if (!booking.value) return false;

  // 1. Cek status booking (HARUS 'Unpaid' atau 'Paid')
  const validBookingStatus = booking.value.status === 'Unpaid' || 
  booking.value.status === 'Paid';

    // 2. Cek status penerbangan (HARUS 'Scheduled' atau 'Delayed')
  const validFlightStatus = booking.value.flightStatus === 'Scheduled' || 
  booking.value.flightStatus === 'Delayed';

  // Tombol cancel HANYA muncul jika KEDUA kondisi terpenuhi
  return validBookingStatus && validFlightStatus;
});

const getStatusColor = (status: string) => {
  const colors: any = {
    'Unpaid': 'bg-yellow-100 text-yellow-700 border-yellow-300',
    'Paid': 'bg-blue-100 text-blue-700 border-blue-300',
    'Cancelled': 'bg-red-100 text-red-700 border-red-300',
    'Rescheduled': 'bg-purple-100 text-purple-700 border-purple-300'
  };
  return colors[status] || 'bg-gray-100 text-gray-700 border-gray-300';
};

onMounted(async () => {
  await fetchBookingById(bookingId);

  if (!booking.value) {
    router.push('/bookings');
  }
});

const formatDateTime = (datetime: string) => {
  const date = new Date(datetime);
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatDate = (date: string) => {
  const d = new Date(date);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const handleUpdate = () => {
  router.push(`/bookings/${bookingId}/update`);
};

const handleCancel = () => {
  showCancelModal.value = true;
};

const confirmCancel = async () => {
  const success = await cancelBooking(bookingId);
  
  showCancelModal.value = false; 
  
  if (success) {
    await fetchBookingById(bookingId);
  }
};


</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-6xl mx-auto px-8 py-6">
        <div class="flex items-center gap-3">
          <button
            @click="router.push('/bookings')"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="text-3xl font-bold text-gray-900">Flight Booking Detail</h1>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-32">
      <div class="text-center">
        <div class="text-7xl mb-4 animate-bounce">🎫</div>
        <p class="text-gray-600 font-medium text-lg">Loading booking details...</p>
      </div>
    </div>

    <div v-else-if="booking" class="max-w-6xl mx-auto px-8 py-8 space-y-6">
      <!-- Booking Header Card -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h2 class="text-3xl font-bold text-gray-900 mb-2">{{ booking.id }}</h2>
            <span :class="['px-4 py-2 rounded-full text-sm font-bold border-2 inline-block', getStatusColor(booking.status)]">
              {{ booking.status }}
            </span>
          </div>
          <div class="text-right text-sm text-gray-600">
            <p><strong>Created:</strong> {{ formatDateTime(booking.createdAt) }}</p>
            <p><strong>Updated:</strong> {{ formatDateTime(booking.updatedAt) }}</p>
          </div>
        </div>
      </div>

    <!-- Flight Information -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-5">
          <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-xl font-bold text-gray-900">Flight Information</h2>
        </div>

        <!-- Flight Header -->
        <div class="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
          <div class="flex items-center gap-4">
            <div class="text-4xl">🛫</div>
            <div>
              <p class="text-2xl font-bold text-gray-900">{{ booking.flightNumber }}</p>
              <p class="text-gray-600">{{ booking.airlineName }} • {{ booking.aircraftType }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-2xl font-bold text-gray-900">
              {{ booking.originAirportCode }} → {{ booking.destinationAirportCode }}
            </p>
          </div>
        </div>

        <!-- Flight Details Grid -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p class="text-sm text-gray-600 mb-1">Departure</p>
            <p class="text-lg font-bold text-gray-900">{{ formatDateTime(booking.departureTime) }}</p>
            <p class="text-sm text-gray-600 mt-1">
              Terminal {{ booking.terminal }} - Gate {{ booking.gate }}
            </p>
          </div>

          <div>
            <p class="text-sm text-gray-600 mb-1">Arrival</p>
            <p class="text-lg font-bold text-gray-900">{{ formatDateTime(booking.arrivalTime) }}</p>
          </div>
          
          <div>
            <p class="text-sm text-gray-600 mb-1">Baggage</p>
            <p class="text-lg font-bold text-gray-900">{{ booking.baggageAllowance }} kg</p>
          </div>

          <div>
            <p class="text-sm text-gray-600 mb-1">Flight Status</p>
            <p class="text-lg font-bold text-gray-900">{{ booking.flightStatus }}</p>
          </div>
        </div>
      </div>
      
      <!-- Class & Pricing -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-5">
          <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-xl font-bold text-gray-900">Class & Pricing</h2>
        </div>

        <div class="bg-gradient-to-r from-blue-50 to-sky-50 rounded-lg p-6 border border-blue-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Class Type</p>
              <p class="text-2xl font-bold text-gray-900">{{ booking.classType }}</p>
              <p class="text-sm text-gray-600 mt-1">{{ booking.passengerCount }} passenger(s)</p>
            </div>
            <div class="text-right">
              <p class="text-sm text-gray-600 mb-1">Total Price</p>
              <p class="text-3xl font-bold text-blue-600">
                Rp {{ booking.totalPrice.toLocaleString('id-ID') }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Contact Information -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-5">
          <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-xl font-bold text-gray-900">Contact Information</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="flex items-start gap-3">
            <div class="text-2xl">📧</div>
            <div>
              <p class="text-sm text-gray-600 mb-1">Email Address</p>
              <p class="text-lg font-semibold text-gray-900">{{ booking.contactEmail }}</p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <div class="text-2xl">📞</div>
            <div>
              <p class="text-sm text-gray-600 mb-1">Phone Number</p>
              <p class="text-lg font-semibold text-gray-900">{{ booking.contactPhone }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Passenger Details -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center justify-between mb-5">
          <div class="flex items-center gap-2">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Passenger Details</h2>
          </div>
          <span class="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
            {{ booking.passengerCount }} Passenger(s)
          </span>
        </div>

        <div class="space-y-4">
          <div
            v-for="(passenger, index) in booking.passengers"
            :key="passenger.id"
            class="bg-gray-50 rounded-xl p-5 border-2 border-gray-200"
          >
            <div class="flex items-start justify-between mb-4">
              <h3 class="text-lg font-bold text-gray-900">Passenger {{ index + 1 }}</h3>
              <div class="flex items-center gap-2 px-3 py-1 bg-blue-100 rounded-lg">
                <span class="text-blue-600">💺</span>
                <span class="font-bold text-blue-600">{{ passenger.seatCode }}</span>
              </div>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p class="text-xs text-gray-500 mb-1">Full Name</p>
                <p class="font-semibold text-gray-900">{{ passenger.fullName }}</p>
              </div>

              <div>
                <p class="text-xs text-gray-500 mb-1">Birth Date</p>
                <p class="font-semibold text-gray-900">{{ formatDate(passenger.birthDate) }}</p>
              </div>

              <div>
                <p class="text-xs text-gray-500 mb-1">Gender</p>
                <p class="font-semibold text-gray-900">{{ passenger.gender }}</p>
              </div>

              <div>
                <p class="text-xs text-gray-500 mb-1">ID/Passport</p>
                <p class="font-semibold text-gray-900">{{ passenger.idPassport }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Available Actions -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-5">
          <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-xl font-bold text-gray-900">Available Actions</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            v-if="canUpdate"
            @click="handleUpdate"
            class="group relative bg-gradient-to-br from-white to-gray-50 rounded-xl border-2 border-gray-200 p-5 hover:border-blue-400 hover:shadow-lg transition-all duration-300 text-left overflow-hidden"
          >
            <div class="absolute inset-0 bg-gradient-to-br from-blue-50 to-sky-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            <div class="relative flex items-center gap-4">
              <div class="flex-shrink-0 w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 group-hover:bg-blue-200 transition-all duration-300">
                ✏️
              </div>
              
              <div class="flex-1">
                <h4 class="font-bold text-gray-900 mb-1 text-lg group-hover:text-blue-600 transition-colors">
                  Update Booking
                </h4>
                <p class="text-sm text-gray-600">
                  Modify contact info, passengers, & seats
                </p>
              </div>

              <svg class="w-6 h-6 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </button>

          <button
            v-if="canCancel"
            @click="handleCancel"
            :disabled="loadingAction" class="group relative bg-gradient-to-br from-white to-gray-50 rounded-xl border-2 border-gray-200 p-5 hover:border-red-400 hover:shadow-lg transition-all duration-300 text-left overflow-hidden"
            >
            <div class="absolute inset-0 bg-gradient-to-br from-red-50 to-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            <div class="relative flex items-center gap-4">
              <div class="flex-shrink-0 w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 group-hover:bg-red-200 transition-all duration-300">
                ❌
              </div>
              
              <div class="flex-1">
                <h4 class="font-bold text-gray-900 mb-1 text-lg group-hover:text-red-600 transition-colors">
                  Cancel Booking
                </h4>
                <p class="text-sm text-gray-600">
                  Cancel this booking
                </p>
              </div>

              <svg class="w-6 h-6 text-gray-400 group-hover:text-red-600 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </button>

          <div
            v-if="!canUpdate && !canCancel"
            class="md:col-span-2 bg-gray-50 border border-gray-200 rounded-xl p-5 text-center"
          >
            <p class="text-gray-600">
              ℹ️ No actions available for this booking status
            </p>
          </div>
        </div>
      </div>

      <!-- Info Banner -->
      <div class="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl p-6 flex items-start gap-4">
        <div class="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">
          💡
        </div>
        <div class="flex-1">
          <h3 class="font-semibold text-blue-900 mb-1 text-lg">Booking Information</h3>
          <ul class="text-blue-700 text-sm space-y-1">
            <li>• Bookings can only be cancelled if status is Unpaid or Paid</li>
            <li>• Cancelled bookings cannot be modified or restored</li>
            <li>• Seat assignments are released when booking is cancelled</li>
            <li>• Contact our support team for payment confirmation</li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <VCancelBookingModal
      :show="showCancelModal"
      :booking="booking" 
      :loading="loadingAction"
      @close="showCancelModal = false"
      @confirm="confirmCancel"
    />

</template>