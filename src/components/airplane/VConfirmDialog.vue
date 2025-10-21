<script setup lang="ts">
interface Props {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
}

defineProps<Props>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm"
  >
    <!-- Overlay transparan (klik untuk cancel) -->
    <div
      class="absolute inset-0 backdrop-blur-md bg-white/20 transition"
      @click="emit('cancel')"
    ></div>


    <!-- Modal box -->
    <div
      class="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 z-10 text-center border border-gray-200"
    >
      <h3 class="text-xl font-bold text-gray-900 mb-3">
        {{ title }}
      </h3>
      <p class="text-gray-600 mb-6">
        {{ message }}
      </p>

      <div class="flex justify-center gap-4">
        <button
          class="px-5 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium transition"
          @click="emit('cancel')"
        >
          {{ cancelText }}
        </button>

        <button
          class="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold transition"
          @click="emit('confirm')"
        >
          {{ confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>
