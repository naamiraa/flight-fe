<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router';
import { computed } from 'vue'; // Pastikan computed di-import
import { useAuthStore } from '@/stores/auth.store'; 

const route = useRoute();
const authStore = useAuthStore();

const navItems = computed(() => {
  const userRole = authStore.user?.role; // Ambil role dari store

  const items = [
    { name: 'Flights', path: '/flight/all' },
    { name: 'Flight Bookings', path: '/bookings' },
    { name: 'Bills', path: '/bills' }
  ];


  if (userRole === 'Superadmin' || userRole === 'FlightAirline') {
    items.unshift(
      { name: 'Home', path: '/'},
      { name: 'Airplanes', path: '/airplanes'}
    );
  }

  return items;
});

const isActive = (path: string) => {
  return route.path === path;
};
</script>

<template>
  <nav class="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-6 py-4">
      <div class="flex items-center justify-between">
        <RouterLink to="/" class="flex items-center gap-3 group">
          <div class="text-2xl group-hover:scale-110 transition-transform duration-200">✈️</div>
          <h1 class="font-bold text-xl tracking-tight">Flight Management</h1>
        </RouterLink>
        
        <div class="flex items-center gap-6">
          <ul class="flex items-center gap-1">
            <li v-for="item in navItems" :key="item.path">
              <RouterLink
                :to="item.path"
                :class="[
                  'px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2',
                  isActive(item.path)
                    ? 'bg-white/20 text-white'
                    : 'text-blue-100 hover:bg-white/10 hover:text-white'
                ]"
              >
                <span>{{ item.name }}</span>
              </RouterLink>
            </li>
          </ul>

          <div class="border-l border-blue-400 pl-6 ml-2 flex items-center gap-3">
            
            <template v-if="authStore.token">
              <span class="text-sm font-medium text-blue-100 hidden md:block">
                Hello, {{ authStore.user?.name || 'User' }} 
                </span>
              <button 
                @click="authStore.logout"
                class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-md hover:shadow-lg"
              >
                Logout
              </button>
            </template>

            <template v-else>
              <button 
                @click="authStore.loginRedirect"
                class="bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-2"
              >
                <span>Login SSO</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
              </button>
            </template>

          </div>
        </div>

      </div>
    </div>
  </nav>
</template>