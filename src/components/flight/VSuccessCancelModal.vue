<!-- // src/components/flight/VSuccessCancelModal.vue
<script setup lang="ts">
import VButton from '@/components/common/VButton.vue';

interface Props {
  show: boolean;
  flightId: string;
}

defineProps<Props>();

const emit = defineEmits<{
  close: [];
}>();
</script> -->
<!-- 
<template>
  <Transition name="modal">
    <div
      v-if="show"
      class="fixed inset-0 z-50 overflow-y-auto"
      @click.self="emit('close')"
    >
      <div class="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"></div>
      
      <div class="flex min-h-screen items-center justify-center p-4">
        <div
          class="relative bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all"
          @click.stop
        >
          <div class="px-6 py-8 text-center">
            <div class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <div class="text-4xl">✅</div>
            </div>
            
            <h3 class="text-2xl font-bold text-gray-900 mb-4">
              Flight Cancelled Successfully!
            </h3>
            
            <div class="bg-gray-50 rounded-lg p-4 mb-6">
              <p class="text-gray-700">
                Flight <strong class="text-gray-900">{{ flightId }}</strong> has been cancelled.
              </p>
            </div>
            
            <VButton
              variant="primary"
              icon="✓"
              @click="emit('close')"
              class="w-full"
            >
              OK
            </VButton>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template> -->

<!-- <style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.95);
}
</style> -->