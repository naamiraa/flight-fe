<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getAirplaneById, updateAirplane } from '@/services/airplane.service';
import { useAirlineStore } from '@/stores/airline.store';
import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VSelect from '@/components/common/VSelect.vue';
import { toast } from 'vue-sonner';

const route = useRoute();
const router = useRouter();
const airlineStore = useAirlineStore();

const airplane = ref<any>(null);
const loading = ref(true);
const saving = ref(false);

onMounted(async () => {
  const id = route.params.id as string;
  await airlineStore.fetchAirlines();

  try {
    const data = await getAirplaneById(id);
    if (data) {
      airplane.value = { ...data };
    }
  } catch (err) {
    toast.error('Failed to load airplane data');
  } finally {
    loading.value = false;
  }
});


const handleSave = async () => {
  if (!airplane.value) return;
  saving.value = true;

  try {
    await updateAirplane(route.params.id as string, {
      airlineId: airplane.value.airlineId,
      model: airplane.value.model,
      seatCapacity: airplane.value.seatCapacity,
      manufactureYear: airplane.value.manufactureYear,
    });

    toast.success('Airplane updated successfully!');
    router.push('/airplanes');
  } catch (err) {
    console.error(err);
    toast.error('Failed to update airplane.');
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 p-8">
    <div class="max-w-2xl mx-auto bg-white rounded-2xl shadow-md border border-gray-100 p-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-6">✈️ Edit Airplane</h1>

      <div v-if="loading" class="text-center text-gray-500 py-10">
        Loading airplane data...
      </div>

      <form v-else @submit.prevent="handleSave" class="space-y-5">
        <!-- Airline -->
        <div>
          <label class="text-gray-700 font-medium mb-1 block">Airline</label>
          <VSelect
            v-model="airplane.airlineId"
            :options="airlineStore.airlines.map(a => ({ value: a.id, label: a.name }))"
            placeholder="Select Airline"
          />
        </div>

        <!-- Model -->
        <div>
          <label class="text-gray-700 font-medium mb-1 block">Model</label>
          <VInput v-model="airplane.model" placeholder="Boeing 737" />
        </div>

        <!-- Seat Capacity -->
        <div>
          <label class="text-gray-700 font-medium mb-1 block">Seat Capacity</label>
          <VInput
            v-model.number="airplane.seatCapacity"
            type="number"
            placeholder="180"
          />
        </div>

        <!-- Manufacture Year -->
        <div>
          <label class="text-gray-700 font-medium mb-1 block">Manufacture Year</label>
          <VInput
            v-model.number="airplane.manufactureYear"
            type="number"
            placeholder="2024"
          />
        </div>

        <!-- Buttons -->
        <div class="flex justify-end gap-3 pt-6">
          <VButton
            variant="secondary"
            @click="router.push('/airplanes')"
          >
            Cancel
          </VButton>

          <VButton
            variant="primary"
            :disabled="saving"
            type="submit"
          >
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </VButton>
        </div>
      </form>
    </div>
  </div>
</template>
