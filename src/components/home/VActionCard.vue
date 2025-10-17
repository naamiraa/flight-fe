<script setup lang="ts">
import { RouterLink } from 'vue-router';

interface Props {
  title: string;
  description: string;
  icon: string;
  to?: string;
}

defineProps<Props>();
</script>

<template>
  <component
    :is="to ? 'RouterLink' : 'div'"
    :to="to"
    class="group relative bg-gradient-to-br from-white to-gray-50 rounded-xl border-2 border-gray-200 p-5 hover:border-blue-400 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden"
  >
    <!-- Hover Background Effect -->
    <div class="absolute inset-0 bg-gradient-to-br from-blue-50 to-sky-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
    
    <!-- Content -->
    <div class="relative flex items-center gap-4">
      <div class="flex-shrink-0 w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 group-hover:bg-blue-200 transition-all duration-300">
        {{ icon }}
      </div>
      
      <div class="flex-1 min-w-0">
        <h4 class="font-bold text-gray-900 mb-1 text-lg group-hover:text-blue-600 transition-colors duration-300">
          {{ title }}
        </h4>
        <p class="text-sm text-gray-600 leading-snug">
          {{ description }}
        </p>
      </div>
      
      <div class="flex-shrink-0">
        <svg 
          class="w-6 h-6 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all duration-300" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/>
        </svg>
      </div>
    </div>
  </component>
</template>