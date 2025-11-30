<script setup lang="ts">
import { onMounted, computed, ref } from "vue";
import { useHomeStore } from "@/stores/home.store";
import VStatCard from "@/components/home/VStatCard.vue";
import VActionCard from "@/components/home/VActionCard.vue";
import VButton from "@/components/common/VButton.vue";

import { useFlightStore } from "@/stores/flight.store"; 
import { useAuthStore } from "@/stores/auth.store"; 

import VFlightReminderList from "@/components/flight/VFlightReminderList.vue"; 


const homeStore = useHomeStore();
const flightStore = useFlightStore();
const authStore = useAuthStore();

const selectedInterval = ref(3);
const lastUpdated = computed(() => {
  if (!homeStore.dashboard?.lastUpdated) return 'Just now';
  return homeStore.dashboard.lastUpdated;
});

const userRole = computed(() => authStore.user?.role || '');
const isAdminOrAirline = computed(() => 
  ['Superadmin', 'FlightAirline'].includes(userRole.value)
);


const loadReminders = () => {
    if (isAdminOrAirline.value) {
        flightStore.fetchReminders(selectedInterval.value);
    }
}
onMounted(() => {
  homeStore.fetchDashboard();

  loadReminders();
});

const handleRefresh = () => {
  homeStore.fetchDashboard();
  loadReminders();
};

const handleIntervalChange = () => {
    loadReminders();
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header Section -->
      <div class="max-w-7xl mx-auto px-8 pt-8 pb-4 text-center">
        <!-- Title + Subtitle -->
        <h1 class="text-3xl font-bold text-gray-900 mb-2 tracking-tight">
          Flight Management System
        </h1>
        <p class="text-gray-600 mb-6">
          Real-time operations and booking management dashboard
        </p>

        <!-- Buttons Section -->
        <div class="flex justify-center items-center gap-4">
          <VButton
            variant="primary"
            icon="✈️"
            to="/airplanes"
          >
            Manage Airplanes
          </VButton>
          <VButton
            variant="secondary"
            icon="🔄"
            @click="handleRefresh"
            :disabled="homeStore.loading"
          >
            Refresh Data
          </VButton>

        </div>

      </div>


    <div class="max-w-7xl mx-auto px-8 pt-4 pb-8">

      <!-- Loading State -->
      <div v-if="homeStore.loading" class="flex items-center justify-center py-32">
        <div class="text-center">
          <div class="text-7xl mb-4 animate-bounce">✈️</div>
          <p class="text-gray-600 font-medium text-lg">Loading dashboard data...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="homeStore.error" class="max-w-2xl mx-auto mt-8">
        <div class="bg-red-50 border-2 border-red-200 rounded-xl p-8 text-center">
          <div class="text-6xl mb-4">⚠️</div>
          <h3 class="text-xl font-semibold text-red-900 mb-2">Failed to Load Dashboard</h3>
          <p class="text-red-600 mb-6">{{ homeStore.error }}</p>
          <VButton variant="primary" icon="🔄" @click="handleRefresh">
            Try Again
          </VButton>
        </div>
      </div>

      <!-- Dashboard Content -->
      <div v-else-if="homeStore.dashboard" class="space-y-8">
        <!-- Last Updated Info -->
        <div class="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <span class="inline-flex items-center gap-2">
            <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span class="font-medium">Last updated:</span>
          </span>
          <span class="text-gray-700">{{ lastUpdated }}</span>
        </div>
        <!-- Statistics Cards Section -->
        <section>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <VStatCard
              title="Active Flights Today"
              :value="homeStore.dashboard.activeFlightsToday"
              subtitle="Scheduled & In Flight"
              badge="Live"
              badge-variant="live"
              icon="🛫"
            />
            
            <VStatCard
              title="Bookings Today"
              :value="homeStore.dashboard.bookingsToday"
              subtitle="New Reservation Made"
              badge="Today"
              badge-variant="today"
              icon="🎫"
            />
            
            <VStatCard
              title="Total Airlines"
              :value="homeStore.dashboard.totalAirlines"
              subtitle="Registered Carriers"
              badge="Active"
              badge-variant="active"
              icon="🏢"
            />
          </div>
        </section>

        <!-- Quick Actions Section -->
        <section>
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-xl font-bold text-gray-900">Quick Actions</h2>
          </div>
          
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <VActionCard
                title="Manage Airplanes"
                description="View and manage aircraft fleet"
                icon="✈️"
                to="/airplanes"
              />
              
              <VActionCard
                title="Register Airplane"
                description="Add new aircraft to fleet"
                icon="➕"
                to="/airplanes/create"
              />

              
              <VActionCard
                title="Manage Flights"
                description="Flight management and scheduling"
                icon="🛫"
                to="/flight/all"
              />
              
              <VActionCard
                title="View Bookings"
                description="Manage and view all flight bookings"
                icon="📋"
                to="/bookings"
              />
            </div>
          </div>
        </section>

        <!-- REMINDER SECTION -->
        <section v-if="isAdminOrAirline">
    
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                    <div class="w-1 h-6 bg-orange-500 rounded-full"></div>
                    <h2 class="text-xl font-bold text-gray-900">Upcoming Flight Reminders</h2>
                </div>

                <div class="flex items-center gap-2">
                    <label class="text-sm text-gray-600 font-medium">Show next:</label>
                    <select 
                        v-model.number="selectedInterval"           
                        @change="handleIntervalChange"
                        class="px-3 py-1 border border-gray-300 rounded-lg text-sm font-medium"
                    >
                        <option :value="1">1 Hour</option>
                        <option :value="3">3 Hours</option>
                        <option :value="6">6 Hours</option>
                        <option :value="12">12 Hours</option>
                        <option :value="24">24 Hours</option>
                        <option :value="48">48 Hours (2 Days)</option>
                        <option :value="72">72 Hours (3 Days)</option>
                        <option :value="168">1 Week</option>
                        <option :value="999">All Upcoming ( > 1 Week)</option>
                    </select>
                </div>
                </div>
            <VFlightReminderList 
                :reminders="flightStore.reminders" 
                :loading="flightStore.loadingReminders"
                :role="userRole"
                :interval="selectedInterval" />
        </section>

        <!-- Info Banner -->
        <section>
          <div class="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl p-6 flex items-start gap-4">
            <div class="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">
              ℹ️
            </div>
            <div class="flex-1">
              <h3 class="font-semibold text-blue-900 mb-1 text-lg">Real-time Dashboard</h3>
              <p class="text-blue-700 leading-relaxed">
                All statistics are updated in real-time. Click refresh to get the latest data from the system.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>