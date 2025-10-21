<script setup lang="ts">
interface Props {
  title?: string;
  description?: string;
  icon?: string;
}

withDefaults(defineProps<Props>(), {
  title: 'No Data Found',
  description: 'We couldn\'t find any data matching your criteria',
  icon: '📭'
});
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-16 text-center">
    <div class="max-w-md mx-auto">
      <div class="text-7xl mb-4">{{ icon }}</div>
      <h3 class="text-2xl font-bold text-gray-900 mb-2">{{ title }}</h3>
      <p class="text-gray-600 leading-relaxed">{{ description }}</p>
    </div>
  </div>
</template>