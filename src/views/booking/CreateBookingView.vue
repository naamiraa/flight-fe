<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';

import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VFormGroup from '@/components/common/VFormGroup.vue';

import { useBookingStore } from '@/stores/booking.store';
import { usePassengerStore } from '@/stores/passenger.store'; 

import VBookingStepper from '@/components/booking/VBookingStepper.vue';
import VPassengerCounter from '@/components/booking/VPassengerCounter.vue';
import VClassSelector from '@/components/booking/VClassSelector.vue';
import VSelect from '@/components/common/VSelect.vue';

import type { PassengerResponse } from '@/interfaces/passenger.interface';
import type { BookingCreateRequest } from '@/interfaces/booking.interface';
import { toast } from 'vue-sonner';

const router = useRouter();
const route = useRoute();
const flightId = route.query.flightId as string;

const bookingStore = useBookingStore();
const passengerStore = usePassengerStore();

const { 
  flightForBooking: flight,
  loading: loadingBooking, 
  loadingAction: submitting 
} = storeToRefs(bookingStore);
const { fetchFlightForBooking, createBooking } = bookingStore;

const { 
  passengers: allPassengers,
  loading: loadingPassengers 
} = storeToRefs(passengerStore);
const { fetchAllPassengers } = passengerStore;

const loading = computed(() => loadingBooking.value || loadingPassengers.value);

const currentStep = ref(2);
const selectedClassId = ref<number | null>(null);

const bookingData = reactive({
  contactEmail: '',
  contactPhone: '',
  passengerCount: 1,
  passengers: [] as Array<{
    passengerId: string | null; 
    seatCode: string;
  }>
});

const selectedClass = computed(() => {
  if (!flight.value || !selectedClassId.value) return null;
  return flight.value.classes.find(c => c.id === selectedClassId.value);
});

const availableSeats = computed(() => {
  return selectedClass.value?.seats.filter(s => !s.isBooked) || [];
});

const totalPrice = computed(() => {
  if (!selectedClass.value) return 0;
  return Number(selectedClass.value.price) * bookingData.passengerCount;
});


watch(() => bookingData.passengerCount, (newCount, oldCount) => {
  if (newCount > oldCount) {
    for (let i = oldCount; i < newCount; i++) {
      bookingData.passengers.push({
        passengerId: null, 
        seatCode: ''
      });
    }
  } else {
    bookingData.passengers = bookingData.passengers.slice(0, newCount);
  }
});

onMounted(async () => {
  if (!flightId) {
    toast.error('Flight ID is required');
    router.push('/flights');
    return;
  }
  
  await fetchFlightForBooking(flightId);
  await fetchAllPassengers(); 

  if (!flight.value) {
    router.push('/flights');
  } else {
    // Inisialisasi passenger
    bookingData.passengers = [{
      passengerId: null,
      seatCode: ''
    }];
  }
});

const handleClassSelect = (classId: number) => {
  selectedClassId.value = classId;
  // Reset pilihan kursi jika ganti kelas
  bookingData.passengers.forEach(p => p.seatCode = '');
};


const validateStep2 = (): boolean => {
  if (!selectedClassId.value) {
    toast.error('Please select a flight class');
    return false;
  }
  
  if (!bookingData.contactEmail) {
    toast.error('Please enter contact email');
    return false;
  }
  if (!bookingData.contactPhone) {
    toast.error('Please enter contact phone');
    return false;
  }
  
  // Ubah validasi penumpang
  for (const [index, p] of bookingData.passengers.entries()) {
    if (!p.passengerId) {
      toast.error(`Please select passenger ${index + 1}`);
      return false;
    }
    if (!p.seatCode) {
      toast.error(`Please select seat for passenger ${index + 1}`);
      return false;
    }
  }
  
  return true;
};

const handleNext = () => {
  if (currentStep.value === 2 && validateStep2()) {
    currentStep.value = 3;
  }
};

const handlePrevious = () => {
  if (currentStep.value === 3) {
    currentStep.value = 2;
  }
};

const handleCancel = () => {
  if (confirm('Are you sure you want to cancel? All data will be lost.')) {
    router.push('/flights');
  }
};

const handleSubmit = async () => {
  if (!flight.value || !selectedClassId.value) return;
  
  const request: BookingCreateRequest = {
    flightId: flight.value.id,
    classFlightId: selectedClassId.value,
    contactEmail: bookingData.contactEmail,
    contactPhone: bookingData.contactPhone,
    passengers: bookingData.passengers.map(p => ({
      passengerId: p.passengerId!, 
      seatCode: p.seatCode
    }))
  };
  
  const newBooking = await createBooking(request);

  if (newBooking) {
    router.push('/bookings');
  }
};

const formatDateTime = (datetime: string) => {
  const date = new Date(datetime);
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getPassengerName = (passengerId: string | null): string => {
  if (!passengerId) return 'N/A';
  const passenger = allPassengers.value.find(p => p.id === passengerId);
  return passenger ? passenger.fullName : 'Unknown Passenger';
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-6xl mx-auto px-8 py-6">
        <h1 class="text-3xl font-bold text-gray-900 mb-1">Book Your Flight</h1>
        <p class="text-gray-600">Complete your flight booking in just a few steps</p>
      </div>
    </div>

    <!-- Loading-->
    <div v-if="loading" class="flex items-center justify-center py-32">
      <div class="text-center">
        <div class="text-7xl mb-4 animate-bounce">🎫</div>
        <p class="text-gray-600 font-medium text-lg">Loading flight details...</p>
      </div>
    </div>

    <div v-else-if="flight" class="max-w-6xl mx-auto px-8 py-8">
      <!-- Stepper-->
      <div class="mb-8">
        <VBookingStepper :current-step="currentStep" />
      </div>


      <!-- Passenger Details-->
      <div v-if="currentStep === 2" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Passenger Information</h2>
          </div>
          
          <!-- Info flght -->
          <div class="bg-gray-50 rounded-lg p-5 mb-6">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-gray-600">Flight Number</p>
                <p class="text-lg font-bold text-gray-900">{{ flight.id }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Route</p>
                <p class="text-lg font-bold text-gray-900">
                  {{ flight.originAirportCode }} → {{ flight.destinationAirportCode }}
                </p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Airline</p>
                <p class="text-lg font-bold text-gray-900">{{ flight.airlineName }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Departure</p>
                <p class="text-lg font-bold text-gray-900">{{ formatDateTime(flight.departureTime) }}</p>
              </div>
            </div>
          </div>

          <p class="text-gray-600 mb-6">Enter contact details and select passengers</p>

           <!-- Contact Information -->
          <div class="mb-8">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <VFormGroup label="Contact Email" :required="true">
                <VInput
                  v-model="bookingData.contactEmail"
                  type="email"
                  placeholder="email@example.com"
                  icon="📧"
                />
              </VFormGroup>


              <VFormGroup label="Contact Phone" :required="true">
                <VInput
                  v-model="bookingData.contactPhone"
                  type="tel"
                  placeholder="+62 812 3456 7890"
                  icon="📞"
                />
              </VFormGroup>
            </div>
          </div>


          <!-- Number of Passengers -->
          <div class="mb-8">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Number of Passengers</h3>
            <div class="flex justify-center">
              <VPassengerCounter v-model="bookingData.passengerCount" />
            </div>
          </div>

          <!-- select class -->
          <div class="mb-8">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Select Flight Class</h3>
            <VClassSelector
              :classes="flight.classes"
              :selected-class-id="selectedClassId"
              @select="handleClassSelect"
            />
          </div>

          <!-- Passenger Details  -->
          <div class="space-y-6">
            <h3 class="text-lg font-semibold text-gray-900">Select Passengers</h3>
            
            <div
              v-for="(passenger, index) in bookingData.passengers"
              :key="index"
              class="bg-gray-50 rounded-xl p-5 border-2 border-gray-200"
            >
              <h4 class="font-bold text-gray-900 mb-4">Passenger {{ index + 1 }}</h4>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div>
                  <VFormGroup label="Select Passenger" :required="true">
                    <select
                      v-model="passenger.passengerId"
                      class="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option :value="null">Choose passenger</option>
                      <option
                        v-for="p in allPassengers"
                        :key="p.id"
                        :value="p.id"
                        :disabled="bookingData.passengers.some((other, i) => i !== index && other.passengerId === p.id)"
                      >
                        {{ p.fullName }} ({{ p.idPassport }})
                      </option>
                    </select>
                  </VFormGroup>
                </div>

                <!-- DROPDOWN KURSI -->
                <div>
                  <VFormGroup label="Select Seat" :required="true">
                    <select
                      v-model="passenger.seatCode"
                      class="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      :disabled="!selectedClassId || !passenger.passengerId"
                    >
                      <option value="">
                        {{ !selectedClassId ? 'Select class first' : (!passenger.passengerId ? 'Select passenger first' : 'Choose seat') }}
                      </option>
                      <option
                        v-for="seat in availableSeats"
                        :key="seat.id"
                        :value="seat.seatCode"
                        :disabled="bookingData.passengers.some((p, i) => i !== index && p.seatCode === seat.seatCode)"
                      >
                        {{ seat.seatCode }} - {{ selectedClass?.classType }}
                      </option>
                    </select>
                  </VFormGroup>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Confirmation -->
      <div v-if="currentStep === 3" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Booking Confirmation</h2>
          </div>
          <p class="text-gray-600 mb-6">Review your booking details before confirming</p>

          <div class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">Flight Details</h3>
            <div class="bg-gray-50 rounded-lg p-5 space-y-2">
              <p><span class="text-gray-600">Flight:</span> <strong>{{ flight.id }}</strong></p>
              <p><span class="text-gray-600">Route:</span> <strong>{{ flight.originAirportCode }} → {{ flight.destinationAirportCode }}</strong></p>
              <p><span class="text-gray-600">Departure:</span> <strong>{{ formatDateTime(flight.departureTime) }}</strong></p>
              <p><span class="text-gray-600">Class:</span> <strong>{{ selectedClass?.classType }}</strong></p>
            </div>
          </div>
          
          <!-- Contact Information -->
          <div class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">Contact Information</h3>
            <div class="bg-gray-50 rounded-lg p-5 space-y-2">
              <p><span class="text-gray-600">Email:</span> <strong>{{ bookingData.contactEmail }}</strong></p>
              <p><span class="text-gray-600">Phone:</span> <strong>{{ bookingData.contactPhone }}</strong></p>
            </div>
          </div>


          <!-- Passengers & Seats  -->
          <div class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">Passengers & Seats</h3>
            <div class="bg-gray-50 rounded-lg p-5 space-y-3">
              <div
                v-for="(passenger, index) in bookingData.passengers"
                :key="index"
                class="flex justify-between items-center border-b border-gray-200 pb-2 last:border-0"
              >
                <span class="text-gray-900">{{ index + 1 }}. {{ getPassengerName(passenger.passengerId) }}</span>
                <span class="font-semibold text-blue-600">{{ passenger.seatCode }}</span>
              </div>
            </div>
          </div>

          <!-- Price Breakdown -->
          <div class="bg-blue-50 rounded-lg p-5 border border-blue-200">
            <h3 class="font-semibold text-gray-900 mb-3">Price Breakdown</h3>
            <div class="space-y-2">
              <div class="flex justify-between text-gray-700">
                <span>{{ selectedClass?.classType }} × {{ bookingData.passengerCount }}</span>
                <span>Rp {{ (Number(selectedClass?.price) * bookingData.passengerCount).toLocaleString('id-ID') }}</span>
              </div>
              <div class="border-t border-blue-300 pt-2 flex justify-between text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>Rp {{ totalPrice.toLocaleString('id-ID') }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-4 mt-8">
        <VButton
          v-if="currentStep > 1"
          variant="secondary"
          @click="handlePrevious"
          class="flex-1"
        >
          Previous
        </VButton>
        
        <VButton
          variant="secondary"
          @click="handleCancel"
          class="flex-1 bg-gray-300 hover:bg-gray-400"
        >
          Cancel
        </VButton>
        
        <VButton
          v-if="currentStep < 3"
          variant="primary"
          @click="handleNext"
          class="flex-1"
        >
          Next
        </VButton>
        
        <VButton
          v-else
          variant="primary"
          @click="handleSubmit"
          :disabled="submitting"
          class="flex-1"
        >
          {{ submitting ? 'Processing...' : 'Confirm Booking' }}
        </VButton>
      </div>
    </div>
  </div>
</template>

