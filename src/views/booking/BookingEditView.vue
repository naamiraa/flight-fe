<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VFormGroup from '@/components/common/VFormGroup.vue';
import VClassSelector from '@/components/booking/VClassSelector.vue';
import { useBookingStore } from '@/stores/booking.store';
import { usePassengerStore } from '@/stores/passenger.store';
import type { BookingUpdateRequest, PassengerBookingRequest, BookedPassenger } from '@/interfaces/booking.interface';
import { toast } from 'vue-sonner';

const router = useRouter();
const route = useRoute();
const bookingId = route.params.id as string;

const bookingStore = useBookingStore();
const passengerStore = usePassengerStore();

const { 
  currentBooking: booking, 
  flightForBooking: flight, 
  loading: loadingBooking, 
  loadingAction: submitting 
} = storeToRefs(bookingStore);
const { fetchBookingById, fetchFlightForBooking, updateBooking } = bookingStore;

// --AMBIL STATE & ACTION (PASSENGER) -
const { 
  passengers: allPassengers, 
  loading: loadingPassengers 
} = storeToRefs(passengerStore);
const { fetchAllPassengers } = passengerStore;

const selectedClassId = ref<number | null>(null);

// Data form, akan diisi di onMounted
const updateData = reactive<{
  contactEmail: string;
  contactPhone: string;
    passengers: Array<{
    passengerId: string | null;
    originalSeatCode: string; 
    seatCode: string;         // <-- Ini untuk v-model dropdown
    }>;
}>({
  contactEmail: '',
  contactPhone: '',
  passengers: [],
});

const loading = computed(() => loadingBooking.value || loadingPassengers.value);

// -COMPUTED PROPERTIES -
const selectedClass = computed(() => {
  if (!flight.value || !selectedClassId.value) return null;
  return flight.value.classes.find(c => c.id === selectedClassId.value);
});

// Kursi yang tersedia = (Semua kursi di kelas) - (yang sudah dibooking orang lain)
const availableSeats = computed(() => {
  if (!selectedClass.value) return [];
  // Ambil daftar seatCode yang sedang dipakai di form
  const seatsInForm = updateData.passengers.map(p => p.seatCode);
  
  return selectedClass.value.seats.filter(seat => 
    !seat.isBooked || // Kursi kosong, ATAU
    seatsInForm.includes(seat.seatCode) // Kursi ini sedang dipakai di form
  );
});

const totalPrice = computed(() => {
  if (!selectedClass.value) return 0;
  return Number(selectedClass.value.price) * updateData.passengers.length;
});

const canAddMore = computed(() => updateData.passengers.length < 10);

onMounted(async () => {
  await fetchAllPassengers();
  
  // Ambil data booking yang mau di-edit
  await fetchBookingById(bookingId);
  
  if (!booking.value) {
    toast.error('Failed to load booking details');
    router.push('/bookings');
    return;
  }
  
  // Ambil data flight terkait (untuk info kelas, kursi, dll)
  await fetchFlightForBooking(booking.value.flightId);
  
  if (!flight.value) {
    toast.error('Failed to load flight details');
    router.push('/bookings');
    return;
  }

  // Cari classId dari booking yang ada
  const currentClass = flight.value.classes.find(c => c.classType === booking.value!.classType);
  if (currentClass) {
    selectedClassId.value = currentClass.id;
  }
  
  updateData.contactEmail = booking.value.contactEmail;
  updateData.contactPhone = booking.value.contactPhone;
  
    updateData.passengers = booking.value.passengers.map((p: BookedPassenger) => ({
    passengerId: p.id,
    originalSeatCode: p.seatCode, 
    seatCode: p.seatCode         // <-- v-model diisi dengan seat yg lama
    }));
});

const handleClassChange = (classId: number) => {
  if (confirm('Changing class will reset all seat assignments. Continue?')) {
    selectedClassId.value = classId;
    updateData.passengers.forEach(p => p.seatCode = ''); // Reset kursi
  }
};

const addPassenger = () => {
  if (canAddMore.value) {
    updateData.passengers.push({
    passengerId: null,
    originalSeatCode: 'None', 
    seatCode: ''
    });
  } else {
    toast.warning('Maximum 10 passengers per booking');
  }
};

const removePassenger = (index: number) => {
  if (updateData.passengers.length > 1) {
    updateData.passengers.splice(index, 1);
  } else {
    toast.warning('At least 1 passenger is required');
  }
};

const validateForm = (): boolean => {
  if (!selectedClassId.value) {
    toast.error('Please select a flight class');
    return false;
  }
  if (!updateData.contactEmail || !updateData.contactPhone) {
    toast.error('Contact email and phone are required');
    return false;
  }
  
  for (const [index, p] of updateData.passengers.entries()) {
    if (!p.passengerId) {
      toast.error(`Please select passenger ${index + 1}`);
      return false;
    }
    if (!p.seatCode) {
      toast.error(`Please select a seat for passenger ${index + 1}`);
      return false;
    }
  }
  
  return true;
};

const handleSubmit = async () => {
  if (!validateForm()) return;
  
  // Buat request
  const request: BookingUpdateRequest = {
    classFlightId: selectedClassId.value!,
    contactEmail: updateData.contactEmail,
    contactPhone: updateData.contactPhone,
    passengers: updateData.passengers.map(p => ({
      passengerId: p.passengerId!, 
      seatCode: p.seatCode
    }))
  };
  
  // Panggil action update
  const updatedBooking = await updateBooking(bookingId, request);
  
  if (updatedBooking) {
    toast.success('Booking updated successfully!');
    router.push(`/bookings/${bookingId}`);
  }
};

const handleCancel = () => {
  if (confirm('Discard all changes?')) {
    router.push(`/bookings/${bookingId}`);
  }
};


const getPassengerDetails = (passengerId: string | null) => {
  if (!passengerId) return null;
  return allPassengers.value.find(p => p.id === passengerId) || null;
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
</script>
<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-6xl mx-auto px-8 py-6">
        <div class="flex items-center gap-3">
          <button
            @click="router.push(`/bookings/${bookingId}`)"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-gray-900 mb-1">Update Booking</h1>
            <p class="text-gray-600">Modify booking details, passengers, and seat assignments</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-32">
      <div class="text-center">
        <div class="text-7xl mb-4 animate-bounce">🎫</div>
        <p class="text-gray-600 font-medium text-lg">Loading booking...</p>
      </div>
    </div>

    <div v-else-if="booking && flight" class="max-w-6xl mx-auto px-8 py-8 space-y-6">
      <!-- Contact Information -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center justify-between mb-5">
          <div class="flex items-center gap-2">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Contact Information</h2>
          </div>
          <p class="text-sm text-gray-600">Update contact details for this booking</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <VFormGroup label="Contact Email" :required="true">
            <VInput
              v-model="updateData.contactEmail"
              type="email"
              placeholder="email@example.com"
              icon="📧"
            />
          </VFormGroup>

          <VFormGroup label="Contact Phone" :required="true">
            <VInput
              v-model="updateData.contactPhone"
              type="tel"
              placeholder="+62 812 3456 7890"
              icon="📞"
            />
          </VFormGroup>
        </div>
      </div>

      <!-- Flight Information (Read-only) -->
      <div class="bg-gray-50 rounded-xl border-2 border-gray-300 p-6">
        <div class="flex items-center justify-between mb-5">
          <div class="flex items-center gap-2">
            <div class="w-1 h-6 bg-gray-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Flight Information</h2>
          </div>
          <p class="text-sm text-gray-600 font-semibold">⚠️ Flight details cannot be changed</p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p class="text-sm text-gray-600">Flight Number</p>
            <p class="font-bold text-gray-900">{{ booking.flightNumber }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Route</p>
            <p class="font-bold text-gray-900">{{ booking.originAirportCode }} → {{ booking.destinationAirportCode }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Departure</p>
            <p class="font-bold text-gray-900">{{ formatDateTime(booking.departureTime) }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Current Class</p>
            <p class="font-bold text-gray-900">{{ booking.classType }}</p>
          </div>
        </div>
      </div>

      <!-- Class Selection -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-5">
          <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-xl font-bold text-gray-900">Class Selection</h2>
        </div>

        <div class="space-y-3">
          <div
            v-for="cls in flight.classes"
            :key="cls.id"
            @click="handleClassChange(cls.id)"
            :class="[
              'flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all',
              selectedClassId === cls.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            ]"
          >
            <div class="flex-1">
              <p class="font-bold text-gray-900">{{ cls.classType }}</p>
              <p class="text-sm text-gray-600">Rp {{ cls.price.toLocaleString('id-ID') }} • {{ cls.availableSeats }} seats available</p>
            </div>
            <div
              :class="[
                'w-6 h-6 rounded-full border-2 flex items-center justify-center',
                selectedClassId === cls.id
                  ? 'border-blue-500 bg-blue-500'
                  : 'border-gray-300'
              ]"
            >
              <span v-if="selectedClassId === cls.id" class="text-white text-xs">✓</span>
            </div>
          </div>
        </div>

        <!-- Selected Class Details -->
        <div v-if="selectedClass" class="mt-6 bg-blue-50 rounded-lg p-5 border border-blue-200">
          <h3 class="font-semibold text-gray-900 mb-3">Selected Class Details</h3>
          <div class="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p class="text-gray-600">Class:</p>
              <p class="font-bold text-gray-900">{{ selectedClass.classType }}</p>
            </div>
            <div>
              <p class="text-gray-600">Price Per Person:</p>
              <p class="font-bold text-blue-600">Rp {{ selectedClass.price.toLocaleString('id-ID') }}</p>
            </div>
            <div>
              <p class="text-gray-600">Total for {{ updateData.passengers.length }} passenger(s):</p>
              <p class="font-bold text-blue-600">Rp {{ totalPrice.toLocaleString('id-ID') }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Passengers & Seats -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center justify-between mb-5">
          <div class="flex items-center gap-2">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Passengers & Seats</h2>
          </div>
          <div class="flex items-center gap-3">
            <span class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
              {{ updateData.passengers.length }} passenger(s)
            </span>
            <VButton
              variant="secondary"
              icon="➕"
              size="sm"
              @click="addPassenger"
              :disabled="!canAddMore"
            >
              Add Passenger
            </VButton>
          </div>
        </div>

        <div class="space-y-4">
          <div
            v-for="(passenger, index) in updateData.passengers"
            :key="index"
            class="bg-gray-50 rounded-xl p-5 border-2 border-gray-200"
          >
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-bold text-gray-900">Passenger {{ index + 1 }}</h3>
              <button
                v-if="updateData.passengers.length > 1"
                @click="removePassenger(index)"
                class="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                title="Remove Passenger"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </button>
            </div>

        <div class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
            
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
                    :disabled="updateData.passengers.some((other, i) => i !== index && other.passengerId === p.id)"
                >
                    {{ p.fullName }} ({{ p.idPassport }})
                </option>
                </select>
            </VFormGroup>

            <div>
                <div class="mb-2">
                <label class="text-sm font-medium text-gray-900">Current Seat:</label>
                <span class="text-sm font-bold text-blue-600 ml-2 px-3 py-1 bg-blue-100 rounded-full">
                    {{ passenger.originalSeatCode || 'None' }}
                </span>
                </div>

                <!-- Dropdown buat milih kursi baru -->
                <div>
                <label :for="'seat-select-' + index" class="block text-sm font-medium text-gray-900 mb-1">
                    Select New Seat <span class="text-red-500">*</span>
                </label>
                <select
                    :id="'seat-select-' + index"
                    v-model="passenger.seatCode"
                    class="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    :disabled="!selectedClassId"
                >
                    <option value="">
                    {{ selectedClassId ? 'Choose new seat' : 'Please select a class first' }}
                    </option>
                    <option
                    v-for="seat in availableSeats"
                    :key="seat.id"
                    :value="seat.seatCode"
                    :disabled="updateData.passengers.some((p, i) => i !== index && p.seatCode === seat.seatCode)"
                    >
                    {{ seat.seatCode }} - {{ selectedClass?.classType }}
                    </option>
                </select>
                </div>
            </div>

            <!-- Detail Penumpang -->
            <div
                v-if="passenger.passengerId && getPassengerDetails(passenger.passengerId)"
                class="md:col-span-2 bg-gray-100 p-4 rounded-lg border grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2"
            >
                <div>
                <p class="text-xs text-gray-500 mb-1">Birth Date</p>
                <p class="font-semibold text-sm">{{ getPassengerDetails(passenger.passengerId)?.birthDate }}</p>
                </div>
                <div>
                <p class="text-xs text-gray-500 mb-1">Gender</p>
                <p class="font-semibold text-sm">{{ getPassengerDetails(passenger.passengerId)?.gender }}</p>
                </div>
                <div>
                <p class="text-xs text-gray-500 mb-1">ID/Passport</p>
                <p class="font-semibold text-sm">{{ getPassengerDetails(passenger.passengerId)?.idPassport }}</p>
                </div>
            </div>
            
            </div> 

          </div>
        </div>

      </div> 

        <div v-if="!canAddMore" class="mt-4 text-center text-sm text-gray-600">
          ℹ️ You have reached the maximum of 10 passengers
        </div>
      </div>

      <!-- Price Summary -->
      <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-5">
          <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-xl font-bold text-gray-900">Price Summary</h2>
        </div>
        <p class="text-sm text-gray-600 mb-4">Updated pricing information</p>

        <div class="bg-gradient-to-r from-blue-50 to-sky-50 rounded-lg p-5 space-y-3">
          <div class="flex justify-between text-gray-700">
            <span>Class price per passenger:</span>
            <span class="font-semibold">Rp {{ selectedClass?.price.toLocaleString('id-ID') || 0 }}</span>
          </div>
          <div class="flex justify-between text-gray-700">
            <span>Number of passengers:</span>
            <span class="font-semibold">{{ updateData.passengers.length }}</span>
          </div>
          <div class="border-t border-blue-300 pt-3 flex justify-between text-xl font-bold text-gray-900">
            <span>Total Price:</span>
            <span class="text-blue-600">Rp {{ totalPrice.toLocaleString('id-ID') }}</span>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-4">
        <VButton
          variant="secondary"
          @click="handleCancel"
          class="flex-1"
        >
          Cancel
        </VButton>
        
        <VButton
          variant="primary"
          @click="handleSubmit"
          :disabled="submitting"
          class="flex-1"
        >
          {{ submitting ? 'Saving...' : 'Save Update' }}
        </VButton>
      </div>
    </div>
  </div>
</template>