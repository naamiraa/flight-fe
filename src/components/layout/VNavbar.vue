<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router';
import { computed } from 'vue';

const route = useRoute();

const navItems = [
  { name: 'Home', path: '/'},
  { name: 'Airplanes', path: '/airplanes'},
  { name: 'Flights', path: '/flight/all' },
  { name: 'Flight Bookings', path: '/bookings' }
];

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
      </div>
    </div>
  </nav>
</template>