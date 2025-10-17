<script setup lang="ts">
interface Props {
  title: string;
  value: string | number;
  subtitle: string;
  badge: string;
  badgeVariant: 'live' | 'today' | 'active';
  icon: string;
}

defineProps<Props>();

const badgeColors = {
  live: 'bg-blue-100 text-blue-700 border-blue-200',
  today: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  active: 'bg-sky-100 text-sky-700 border-sky-200'
};
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-200">
    <div class="flex items-start justify-between mb-4">
      <div class="flex items-center gap-3">
        <div class="text-3xl">{{ icon }}</div>
        <h3 class="text-sm font-medium text-gray-600">{{ title }}</h3>
      </div>
      <span 
        :class="badgeColors[badgeVariant]"
        class="px-2.5 py-1 rounded-full text-xs font-semibold border uppercase tracking-wide"
      >
        {{ badge }}
      </span>
    </div>
    <div class="space-y-1">
      <p class="text-4xl font-bold text-gray-900">{{ value }}</p>
      <p class="text-sm text-gray-500">{{ subtitle }}</p>
    </div>
  </div>
</template>