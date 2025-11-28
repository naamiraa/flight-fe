<script setup lang="ts">
import { onMounted, ref, computed, watch } from 'vue'; // Tambah watch
import { useRoute, useRouter } from 'vue-router';
import { useBillStore } from '@/stores/bill.store';
import { useAuthStore } from '@/stores/auth.store';
import { useLoyaltyStore } from '@/stores/loyalty.store'; // <--- Import Store Baru

const route = useRoute();
const router = useRouter();
const billStore = useBillStore();
const authStore = useAuthStore();

const loyaltyStore = useLoyaltyStore();

const billId = route.params.id as string;
const showPayModal = ref(false);
const couponCode = ref('');

onMounted(() => {
  billStore.fetchBillById(billId);
});

watch(showPayModal, (newVal) => {
  if (newVal) {
    loyaltyStore.fetchMyCoupons();
  }
});

const bill = computed(() => billStore.currentBill);
const isCustomer = computed(() => authStore.user?.role === 'Customer');

const myCoupons = computed(() => loyaltyStore.availableCoupons);

const selectedCoupon = computed(() => {
  return myCoupons.value.find(c => c.couponCode === couponCode.value);
});

const finalAmountToPay = computed(() => {
  const original = bill.value?.amount || 0;
  if (!selectedCoupon.value) return original;
  
  // Hitung diskon di frontend buat display doang
  const discount = (original * selectedCoupon.value.percentOff) / 100;
  return original - discount;
});



const formatCurrency = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);
const formatDate = (datetime: string | undefined) => { 
  if (!datetime) return 'N/A';
  const date = new Date(datetime);
  return date.toLocaleString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
const handlePayment = async () => {
  const success = await billStore.payBill(billId, couponCode.value);
  if (success) {
    showPayModal.value = false;
    couponCode.value = ''; // Reset kupon
  }
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">

    <!-- Header Section -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-5xl mx-auto px-8 py-6 flex justify-between items-center">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 tracking-tight">Bill Details</h1>
          <p class="text-gray-600">View and manage your billing information</p>
        </div>

        <!-- Status Badge -->
        <div>
          <span 
            v-if="bill?.status === 'PAID'"
            class="px-4 py-1 rounded-full bg-green-100 text-green-700 font-semibold text-sm border border-green-300"
          >
            PAID
          </span>
          <span 
            v-else
            class="px-4 py-1 rounded-full bg-red-100 text-red-700 font-semibold text-sm border border-red-300"
          >
            UNPAID
          </span>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="max-w-5xl mx-auto px-8 py-10">

      <!-- Loading State -->
      <div v-if="billStore.loading && !bill" class="flex justify-center py-40">
        <div class="text-center">
          <div class="text-6xl mb-4 animate-bounce">💳</div>
          <p class="text-gray-600 font-medium text-lg">Loading bill details...</p>
        </div>
      </div>

      <div v-else-if="bill" class="bg-white rounded-xl shadow-md border border-gray-200 p-8 space-y-10">

        <!-- Info Grid -->
        <section>
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Billing Information</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-8">

              <div>
                <p class="text-gray-500 text-sm font-semibold mb-1">Bill ID</p>
                <p class="text-gray-800 font-mono font-bold">{{ bill.billId }}</p>
              </div>

            <div>
              <p class="text-gray-500 text-sm font-semibold mb-1">Service Name</p>
              <p class="text-gray-900 text-lg font-bold">{{ bill.serviceName }}</p>
            </div>

            <div>
              <p class="text-gray-500 text-sm font-semibold mb-1">Reference ID</p>
              <p class="text-gray-800 font-mono">{{ bill.serviceReferenceId }}</p>
            </div>

            <div class="md:col-span-2">
              <p class="text-gray-500 text-sm font-semibold mb-1">Description</p>
              <p class="text-gray-900 text-lg">{{ bill.description }}</p>
            </div>

            <div class="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p class="text-gray-600 text-xs font-bold uppercase mb-1">Created At</p>
              <p class="text-gray-900 font-medium">{{ formatDate(bill.createdAt) }}</p>
            </div>

     
            <!-- payment timestamp -->
            <div v-if="bill.status === 'PAID'" class="md:col-span-2">
              <div class="bg-green-50 border border-green-200 p-5 rounded-xl flex items-center gap-3">
                <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-700 text-xl">✓</div>
                <div>
                  <p class="font-bold text-green-800">Payment Successful</p>
                  <p class="text-green-700 text-sm">Paid at: {{ formatDate(bill.paymentTimestamp) }}</p>
                </div>
              </div>
            </div>

          </div>
        </section>

        <hr class="border-gray-200">

        <!-- Total Amount -->
        <section class="flex justify-between items-end">
          <div>
            <p class="text-gray-500 font-medium">Total Amount</p>
            <p class="text-gray-400 text-xs">Includes taxes & admin fees</p>
          </div>
          <p class="text-3xl font-extrabold text-gray-00">
            {{ formatCurrency(bill.amount) }}
          </p>
        </section>

        <!-- Buttons -->
        <div class="flex gap-3 pt-6">
          <button 
            @click="router.back()"
            class="px-6 py-3 border border-gray-300 rounded-xl font-bold text-gray-700 hover:bg-gray-100 transition"
          >
            Back
          </button>

          <button 
            v-if="isCustomer && bill.status === 'UNPAID'"
            @click="showPayModal = true"
            class="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg transition"
          >
            Pay Now
          </button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div 
      v-if="showPayModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-gray-200 animate-in fade-in zoom-in">

        <h3 class="text-xl font-bold text-gray-900 mb-4">Confirm Payment</h3>

        <div class="bg-blue-50 border border-blue-200 p-4 rounded-xl mb-5">
          <p class="text-gray-700 text-sm mb-1">Amount to Pay:</p>
          
          <div v-if="selectedCoupon">
             <span class="text-gray-500 line-through text-sm mr-2">
                {{ formatCurrency(bill?.amount ?? 0) }}
             </span>
             <span class="text-2xl font-bold text-green-700">
                {{ formatCurrency(finalAmountToPay) }}
             </span>
             <p class="text-xs text-green-600 mt-1">
                Discount applied: {{ selectedCoupon.percentOff }}%
             </p>
          </div>

          <div v-else>
             <p class="text-2xl font-bold text-gray-900">
                {{ formatCurrency(bill?.amount ?? 0) }}
             </p>
          </div>
        </div>

        <!-- Coupon -->
        <label class="block font-semibold text-gray-800 mb-2">Use Coupon</label>
        
        <div v-if="loyaltyStore.loading" class="text-sm text-gray-500 mb-4">
           Loading your coupons...
        </div>

        <div v-else>
            <select
              v-model="couponCode"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg mb-2 text-gray-800 bg-white"
            >
              <option value="">No Coupon Selected</option>
              
              <option 
                v-for="coupon in myCoupons" 
                :key="coupon.couponId" 
                :value="coupon.couponCode"
              >
                {{ coupon.couponName }} ({{ coupon.percentOff }}% Off) - [{{ coupon.couponCode }}]
              </option>
            </select>

            <p v-if="myCoupons.length === 0" class="text-xs text-orange-500 mb-4">
              You don't have any active coupons.
            </p>
            
            <p v-if="couponCode" class="text-sm text-green-600 mb-6 font-medium">
               Coupon selected! Discount will be applied.
            </p>
        </div>

        <div class="flex justify-end gap-3 border-t pt-5">
          <button 
            @click="showPayModal = false"
            class="px-5 py-2.5 rounded-lg font-bold text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </button>

          <button 
            @click="handlePayment"
            :disabled="billStore.loading"
            class="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg disabled:opacity-50"
          >
            {{ billStore.loading ? 'Processing...' : 'Confirm Payment' }}
          </button>
        </div>

      </div>
    </div>
  </div>
</template>
