<script setup lang="ts">
interface Props {
  label: string;
  required?: boolean;
  description?: string;
  error?: string;
}

withDefaults(defineProps<Props>(), {
  required: false
});
</script>

<template>
  <div class="space-y-2">
    <label class="block">
      <span class="text-sm font-semibold text-gray-700">
        {{ label }}
        <span v-if="required" class="text-red-500">*</span>
      </span>
    </label>
    
    <slot />
    
    <p v-if="description" class="text-xs text-gray-500">
      {{ description }}
    </p>
    
    <p v-if="error" class="text-xs text-red-600 font-medium">
      {{ error }}
    </p>
  </div>
</template>