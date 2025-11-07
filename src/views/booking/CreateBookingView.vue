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

const departureFlightId = (route.query.departureFlightId || route.query.flightId) as string;
const returnFlightId = route.query.returnFlightId as string | undefined;
const isRoundTrip = computed(() => !!returnFlightId);

const bookingStore = useBookingStore();
const passengerStore = usePassengerStore();

const { 
  departureFlight,
  returnFlight,
  loading: loadingBooking, 
  loadingAction: submitting 
} = storeToRefs(bookingStore);
const { fetchDepartureFlight, fetchReturnFlight, createBooking, cancelBooking } = bookingStore;

const { 
  passengers: allPassengers,
  loading: loadingPassengers 
} = storeToRefs(passengerStore);
const { fetchAllPassengers } = passengerStore;

const loading = computed(() => loadingBooking.value || loadingPassengers.value);

const currentStep = ref(1); // Mulai dari step 1

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Cek email
const phoneRegex = /^\+?[0-9]{10,15}$/; // Cek 10-15 digit angka

// (Variabel duplikat 'selectedClassId' dihapus)
const selectedDepartureClassId = ref<number | null>(null);
const selectedReturnClassId = ref<number | null>(null);

const bookingData = reactive({
  contactEmail: '',
  contactPhone: '',
  passengerCount: 1,
  passengers: [] as Array<{
    passengerId: string | null; 
    departureSeatCode: string;
    returnSeatCode: string;
  }>
});

const selectedDepartureClass = computed(() => {
  if (!departureFlight.value || !selectedDepartureClassId.value) return null;
  return departureFlight.value.classes.find(c => c.id === selectedDepartureClassId.value);
});
const availableDepartureSeats = computed(() => {
  return selectedDepartureClass.value?.seats.filter(s => !s.isBooked) || [];
});

const selectedReturnClass = computed(() => {
  if (!returnFlight.value || !selectedReturnClassId.value) return null;
  return returnFlight.value.classes.find(c => c.id === selectedReturnClassId.value);
});
const availableReturnSeats = computed(() => {
  return selectedReturnClass.value?.seats.filter(s => !s.isBooked) || [];
});

const departurePrice = computed(() => {
  if (!selectedDepartureClass.value) return 0;
  return Number(selectedDepartureClass.value.price) * bookingData.passengerCount;
});
const returnPrice = computed(() => {
  if (!isRoundTrip.value || !selectedReturnClass.value) return 0;
  return Number(selectedReturnClass.value.price) * bookingData.passengerCount;
});
const totalPrice = computed(() => departurePrice.value + returnPrice.value);

watch(() => bookingData.passengerCount, (newCount, oldCount) => {
  if (newCount > oldCount) {
    for (let i = oldCount; i < newCount; i++) {
      bookingData.passengers.push({
        passengerId: null, 
        departureSeatCode: '',
        returnSeatCode: ''
      });
    }
  } else {
    bookingData.passengers = bookingData.passengers.slice(0, newCount);
  }
});

onMounted(async () => {
  if (!departureFlightId) {
    toast.error('Departure Flight ID is required');
    router.push('/flights');
    return;
  }
  
  await fetchDepartureFlight(departureFlightId);
  if (isRoundTrip.value && returnFlightId) {
    await fetchReturnFlight(returnFlightId);
  }
  
  await fetchAllPassengers(); 

  // Inisialisasi 1 penumpang
  bookingData.passengers = [{
    passengerId: null,
    departureSeatCode: '',
    returnSeatCode: ''
  }];
  
  // Set step ke 2 setelah data flight di-load
  if (departureFlight.value) {
    currentStep.value = 2;
  }
});



const validateStep2 = (): boolean => {
  if (!bookingData.contactEmail) {
    toast.error('Please enter contact email');
    return false;
  }
  // Cek format email
  if (!emailRegex.test(bookingData.contactEmail)) {
    toast.error('Invalid email format');
    return false;
  }
  if (!bookingData.contactPhone) {
    toast.error('Please enter contact phone');
    return false;
  }
  // Cek format telepon
  if (!phoneRegex.test(bookingData.contactPhone)) {
    toast.error('Invalid phone number format (must be 10-15 digits)');
    return false;
  }
  
  if (!selectedDepartureClassId.value) {
    toast.error('Please select a departure flight class');
    return false;
  }
  if (isRoundTrip.value && !selectedReturnClassId.value) {
    toast.error('Please select a return flight class');
    return false;
  }
  
  for (const [index, p] of bookingData.passengers.entries()) {
    if (!p.passengerId) {
      toast.error(`Please select passenger ${index + 1}`);
      return false;
    }
    if (!p.departureSeatCode) {
      toast.error(`Please select departure seat for passenger ${index + 1}`);
      return false;
    }
    if (isRoundTrip.value && !p.returnSeatCode) {
      toast.error(`Please select return seat for passenger ${index + 1}`);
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
    router.push('/flight/all');
  }
};

const handleSubmit = async () => {
  if (!departureFlight.value || !selectedDepartureClassId.value) {
      toast.error("Departure flight data is missing.");
      return;
  }
  if (isRoundTrip.value && (!returnFlight.value || !selectedReturnClassId.value)) {
      toast.error("Return flight data is missing.");
      return;
  }

  // Buat Request untuk Departure
  const departureRequest: BookingCreateRequest = {
    flightId: departureFlight.value.id,
    classFlightId: selectedDepartureClassId.value,
    contactEmail: bookingData.contactEmail,
    contactPhone: bookingData.contactPhone,
    passengers: bookingData.passengers.map(p => ({
      passengerId: p.passengerId!, 
      seatCode: p.departureSeatCode
    }))
  };

  let returnRequest: BookingCreateRequest | null = null;
  if (isRoundTrip.value) {
    // Buat Request untuk Return
    returnRequest = {
      flightId: returnFlight.value!.id,
      classFlightId: selectedReturnClassId.value!,
      contactEmail: bookingData.contactEmail,
      contactPhone: bookingData.contactPhone,
      passengers: bookingData.passengers.map(p => ({
        passengerId: p.passengerId!, 
        seatCode: p.returnSeatCode
      }))
    };
  }
  
  // 3. Panggil API
  try {
    const departureBooking = await createBooking(departureRequest);
    
    if (departureBooking && returnRequest) {
      // Jika booking pergi sukses DAN ini round trip, book pulangnya
      const returnBooking = await createBooking(returnRequest);
      
      if (returnBooking) {
        toast.success("Successfully booked round trip!");
        router.push('/bookings'); // Sukses 2-2nya
      } else {
        // Jika booking pulang GAGAL, booking pergi harus dibatalkan
        toast.error("Failed to book return flight. Cancelling departure booking...");
        await bookingStore.cancelBooking(departureBooking.id);
      }
    } else if (departureBooking) {
      // Sukses (One-Way)
      toast.success("Booking created successfully!");
      router.push('/bookings');
    }
  } catch (e: any) {
    toast.error(`An error occurred: ${e.message}`);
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
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-6xl mx-auto px-8 py-6">
        <h1 class="text-3xl font-bold text-gray-900 mb-1">Book Your Flight</h1>
        <p class="text-gray-600">Complete your flight booking in just a few steps</p>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-32">
      <div class="text-center">
        <div class="text-7xl mb-4 animate-bounce">🎫</div>
        <p class="text-gray-600 font-medium text-lg">Loading flight details...</p>
      </div>
    </div>

    <div v-else-if="departureFlight" class="max-w-6xl mx-auto px-8 py-8">
      <div class="mb-8">
        <VBookingStepper :current-step="currentStep" />
      </div>

      <div v-if="currentStep === 2" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Passenger Information</h2>
          </div>
          
          <div class="bg-gray-50 rounded-lg p-5 mb-6">
            <h3 class="text-sm font-semibold text-gray-500 mb-2 uppercase">Departure Flight</h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-gray-600">Flight Number</p>
                <p class="text-lg font-bold text-gray-900">{{ departureFlight.id }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Route</p>
                <p class="text-lg font-bold text-gray-900">
                  {{ departureFlight.originAirportCode }} → {{ departureFlight.destinationAirportCode }}
                </p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Airline</p>
                <p class="text-lg font-bold text-gray-900">{{ departureFlight.airlineName }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Departure</p>
                <p class="text-lg font-bold text-gray-900">{{ formatDateTime(departureFlight.departureTime) }}</p>
              </div>
            </div>
          </div>
          
          <div v-if="isRoundTrip && returnFlight" class="bg-gray-50 rounded-lg p-5 mb-6">
            <h3 class="text-sm font-semibold text-gray-500 mb-2 uppercase">Return Flight</h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-gray-600">Flight Number</p>
                <p class="text-lg font-bold text-gray-900">{{ returnFlight.id }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Route</p>
                <p class="text-lg font-bold text-gray-900">
                  {{ returnFlight.originAirportCode }} → {{ returnFlight.destinationAirportCode }}
                </p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Airline</p>
                <p class="text-lg font-bold text-gray-900">{{ returnFlight.airlineName }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Departure</p>
                <p class="text-lg font-bold text-gray-900">{{ formatDateTime(returnFlight.departureTime) }}</p>
              </div>
            </div>
          </div>

          <p class="text-gray-600 mb-6">Enter contact details and select passengers</p>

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

          <div class="mb-8">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Number of Passengers</h3>
            <div class="flex justify-center">
              <VPassengerCounter v-model="bookingData.passengerCount" />
            </div>
          </div>

          <div class="mb-8">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Select Departure Flight Class</h3>
            <VClassSelector
              :classes="departureFlight.classes"
              :selected-class-id="selectedDepartureClassId"
              @select="selectedDepartureClassId = $event; bookingData.passengers.forEach(p => p.departureSeatCode = '')"
            />
          </div>

          <div v-if="isRoundTrip && returnFlight" class="mb-8">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Select Return Flight Class</h3>
            <VClassSelector
              :classes="returnFlight.classes"
              :selected-class-id="selectedReturnClassId"
              @select="selectedReturnClassId = $event; bookingData.passengers.forEach(p => p.returnSeatCode = '')"
            />
          </div>

          <div class="space-y-6">
            <h3 class="text-lg font-semibold text-gray-900">Select Passengers & Seats</h3>
            
            <div
              v-for="(passenger, index) in bookingData.passengers"
              :key="index"
              class="bg-gray-50 rounded-xl p-5 border-2 border-gray-200"
            >
              <h4 class="font-bold text-gray-900 mb-4">Passenger {{ index + 1 }}</h4>
              
              <div class="mb-4">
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

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div>
                  <VFormGroup label="Select Departure Seat" :required="true">
                    <select
                      v-model="passenger.departureSeatCode"
                      class="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      :disabled="!selectedDepartureClassId || !passenger.passengerId"
                    >
                      <option value="">
                        {{ !selectedDepartureClassId ? 'Select class first' : (!passenger.passengerId ? 'Select passenger first' : 'Choose seat') }}
                      </option>
                      <option
                        v-for="seat in availableDepartureSeats"
                        :key="seat.id"
                        :value="seat.seatCode"
                        :disabled="bookingData.passengers.some((p, i) => i !== index && p.departureSeatCode === seat.seatCode)"
                      >
                        {{ seat.seatCode }} - {{ selectedDepartureClass?.classType }}
                      </option>
                    </select>
                  </VFormGroup>
                </div>
                
                <div v-if="isRoundTrip">
                  <VFormGroup label="Select Return Seat" :required="true">
                    <select
                      v-model="passenger.returnSeatCode"
                      class="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      :disabled="!selectedReturnClassId || !passenger.passengerId"
                    >
                      <option value="">
                        {{ !selectedReturnClassId ? 'Select class first' : (!passenger.passengerId ? 'Select passenger first' : 'Choose seat') }}
                      </option>
                      <option
                        v-for="seat in availableReturnSeats"
                        :key="seat.id"
                        :value="seat.seatCode"
                        :disabled="bookingData.passengers.some((p, i) => i !== index && p.returnSeatCode === seat.seatCode)"
                      >
                        {{ seat.seatCode }} - {{ selectedReturnClass?.classType }}
                      </option>
                    </select>
                  </VFormGroup>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentStep === 3" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Booking Confirmation</h2>
          </div>
          <p class="text-gray-600 mb-6">Review your booking details before confirming</p>

          <div class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">Departure Flight Details</h3>
            <div class="bg-gray-50 rounded-lg p-5 space-y-2">
              <p><span class="text-gray-600">Flight:</span> <strong>{{ departureFlight.id }}</strong></p>
              <p><span class="text-gray-600">Route:</span> <strong>{{ departureFlight.originAirportCode }} → {{ departureFlight.destinationAirportCode }}</strong></p>
              <p><span class="text-gray-600">Departure:</span> <strong>{{ formatDateTime(departureFlight.departureTime) }}</strong></p>
              <p><span class="text-gray-600">Class:</span> <strong>{{ selectedDepartureClass?.classType }}</strong></p>
            </div>
          </div>

          <div v-if="isRoundTrip && returnFlight" class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">Return Flight Details</h3>
            <div class="bg-gray-50 rounded-lg p-5 space-y-2">
              <p><span class="text-gray-600">Flight:</span> <strong>{{ returnFlight.id }}</strong></p>
              <p><span class="text-gray-600">Route:</span> <strong>{{ returnFlight.originAirportCode }} → {{ returnFlight.destinationAirportCode }}</strong></p>
              <p><span class="text-gray-600">Departure:</span> <strong>{{ formatDateTime(returnFlight.departureTime) }}</strong></p>
              <p><span class="text-gray-600">Class:</span> <strong>{{ selectedReturnClass?.classType }}</strong></p>
            </div>
          </div>
          
          <div class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">Contact Information</h3>
            <div class="bg-gray-50 rounded-lg p-5 space-y-2">
              <p><span class="text-gray-600">Email:</span> <strong>{{ bookingData.contactEmail }}</strong></p>
              <p><span class="text-gray-600">Phone:</span> <strong>{{ bookingData.contactPhone }}</strong></p>
            </div>
          </div>

          <div class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">Passengers & Seats</h3>
            <div class="bg-gray-50 rounded-lg p-5 space-y-3">
              <div
                v-for="(passenger, index) in bookingData.passengers"
                :key="index"
                class="flex flex-col md:flex-row justify-between md:items-center border-b border-gray-200 pb-2 last:border-0"
              >
                <span class="text-gray-900 mb-1 md:mb-0">{{ index + 1 }}. {{ getPassengerName(passenger.passengerId) }}</span>
                <span class="font-semibold text-blue-600 text-left md:text-right">
                  <span class="block">Dep: {{ passenger.departureSeatCode }}</span>
                  <span v-if="isRoundTrip" class="block">Ret: {{ passenger.returnSeatCode }}</span>
                </span>
              </div>
            </div>
          </div>

          <div class="bg-blue-50 rounded-lg p-5 border border-blue-200">
            <h3 class="font-semibold text-gray-900 mb-3">Price Breakdown</h3>
            <div class="space-y-2">
              <div class="flex justify-between text-gray-700">
                <span>{{ selectedDepartureClass?.classType }} (Departure) × {{ bookingData.passengerCount }}</span>
                <span>Rp {{ departurePrice.toLocaleString('id-ID') }}</span>
              </div>
              <div v-if="isRoundTrip" class="flex justify-between text-gray-700">
                <span>{{ selectedReturnClass?.classType }} (Return) × {{ bookingData.passengerCount }}</span>
                <span>Rp {{ returnPrice.toLocaleString('id-ID') }}</span>
              </div>
              <div class="border-t border-blue-300 pt-2 flex justify-between text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>Rp {{ totalPrice.toLocaleString('id-ID') }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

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
