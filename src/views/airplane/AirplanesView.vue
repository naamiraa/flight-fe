<script setup lang="ts">
import { onMounted, watch, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAirplaneStore } from '@/stores/airplane.store';
import { useAirlineStore } from '@/stores/airline.store';
import VButton from '@/components/common/VButton.vue';
import VInput from '@/components/common/VInput.vue';
import VSelect from '@/components/common/VSelect.vue';
import VTable from '@/components/airplane/VTable.vue';
import VEmptyState from '@/components/airplane/VEmptyState.vue';
import VConfirmDialog from '@/components/airplane/VConfirmDialog.vue';


const router = useRouter();
const airplaneStore = useAirplaneStore();
const airlineStore = useAirlineStore();
const showDeactivateConfirm = ref(false);
const showActivateConfirm = ref(false);
const selectedId = ref<string | null>(null);


onMounted(() => {
  airplaneStore.fetchAirplanes();
});

onMounted(() => {
  airlineStore.fetchAirlines();
});

watch(
  () => airplaneStore.filters,
  () => {
    airplaneStore.fetchAirplanes();
  },
  { deep: true }
);

const handleEdit = (id: string) => {
  router.push(`/airplanes/${id}/edit`);
};

const openDeactivateConfirm = (id: string) => {
  selectedId.value = id;
  showDeactivateConfirm.value = true;
};

const openActivateConfirm = (id: string) => {
  selectedId.value = id;
  showActivateConfirm.value = true;
};

const closeConfirm = () => {
  showDeactivateConfirm.value = false;
  showActivateConfirm.value = false;
  selectedId.value = null;
};

const confirmDeactivate = async () => {
  if (selectedId.value) {
    await airplaneStore.deactivateAirplane(selectedId.value);
    closeConfirm();
  }
};

const confirmActivate = async () => {
  if (selectedId.value) {
    await airplaneStore.activateAirplaneById(selectedId.value);
    closeConfirm();
  }
};

const handleRegister = () => {
  router.push('/airplanes/create');
};

const handleDetail = (id: string) => {
  router.push(`/airplanes/${id}`); 
};


</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
    <!-- Header Section -->
    <div class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-7xl mx-auto px-8 py-6">
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-gray-900 mb-1 tracking-tight">
              Airplane Management
            </h1>
            <p class="text-gray-600">
              Manage your aircraft fleet and monitor airplane status
            </p>
          </div>
          <div class="flex items-center gap-3">
            <VButton
              variant="secondary"
              icon="🔄"
              @click="airplaneStore.resetFilters()"
            >
              Reset Filters
            </VButton>
            <VButton
              variant="primary"
              icon="➕"
              @click="handleRegister"
            >
              Register Airplane
            </VButton>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-8 py-8">
      <!-- Filters Section -->
      <section class="mb-8">
        <div class="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6">
          <div class="flex items-center gap-2 mb-5">
            <div class="w-1 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-lg font-bold text-gray-900">Filters</h2>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
            <VInput
              v-model="airplaneStore.filters.search"
              placeholder="Search by ID, model, airline..."
              icon="🔍"
            />
            
            <!-- <VSelect
              v-model="airplaneStore.filters.status"
              :options="['Active', 'Inactive']"
              placeholder="All Status"
              icon="📊"
            /> -->

            <VSelect
            v-model="airplaneStore.filters.status"
            :options="['Active', 'Inactive']"
            placeholder="All Status"
            @change="console.log('status changed:', airplaneStore.filters.status)"
            />
            
            <VSelect
              v-model="airplaneStore.filters.airline"
              :options="airlineStore.airlines.map(a => ({ value: a.id, label: a.name }))"
              placeholder="All Airlines"
            />

            
            <VSelect
              v-model="airplaneStore.filters.model"
              :options="airplaneStore.uniqueModels"
              placeholder="All Models"
            />
            
            <VSelect
              v-model="airplaneStore.filters.manufactureYear"
              :options="airplaneStore.uniqueYears"
              placeholder="All Years"
            />
          </div>
        </div>
      </section>

      <!-- Loading State -->
      <div v-if="airplaneStore.loading" class="flex items-center justify-center py-32">
        <div class="text-center">
          <div class="text-7xl mb-4 animate-bounce">✈️</div>
          <p class="text-gray-600 font-medium text-lg">Loading airplanes...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="airplaneStore.error" class="max-w-2xl mx-auto">
        <div class="bg-red-50 border-2 border-red-200 rounded-xl p-8 text-center">
          <div class="text-6xl mb-4">⚠️</div>
          <h3 class="text-xl font-semibold text-red-900 mb-2">Failed to Load Airplanes</h3>
          <p class="text-red-600 mb-6">{{ airplaneStore.error }}</p>
          <VButton variant="primary" icon="🔄" @click="airplaneStore.fetchAirplanes()">
            Try Again
          </VButton>
        </div>
      </div>

      <!-- Table or Empty State -->
      <section v-else>
        <VTable
          v-if="airplaneStore.filteredAirplanes.length > 0"
          :airplanes="airplaneStore.filteredAirplanes"
          @edit="handleEdit"
          @detail="handleDetail"
          @deactivate="openDeactivateConfirm"
          @activate="openActivateConfirm"
        />
        
        <VEmptyState
          v-else
          title="No Airplanes Found"
          description="We couldn't find any airplanes matching your criteria. Try adjusting your filters or register a new airplane."
          icon="✈️"
        />
      </section>

      <!-- Info Banner -->
      <section class="mt-8">
        <div class="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl p-6 flex items-start gap-4">
          <div class="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">
            💡
          </div>
          <div class="flex-1">
            <h3 class="font-semibold text-blue-900 mb-1 text-lg">Quick Tips</h3>
            <ul class="text-blue-700 text-sm space-y-1">
              <li>• Use the search bar to quickly find airplanes by registration number, model, or airline</li>
              <li>• Filter by status to view only active or inactive airplanes</li>
              <li>• Click edit to update airplane information or deactivate to remove from active fleet</li>
            </ul>
          </div>
        </div>
      </section>
    </div>

    <!-- Popup deactivate -->
    <VConfirmDialog
      v-if="showDeactivateConfirm"
      title="Deactivate Airplane"
      message="Are you sure you want to deactivate this airplane?"
      confirm-text="Yes, Deactivate"
      cancel-text="Cancel"
      @confirm="confirmDeactivate"
      @cancel="closeConfirm"
    />

    <!-- Popup activate -->
    <VConfirmDialog
      v-if="showActivateConfirm"
      title="Activate Airplane"
      message="Are you sure you want to activate this airplane?"
      confirm-text="Yes, Activate"
      cancel-text="Cancel"
      @confirm="confirmActivate"
      @cancel="closeConfirm"
    />

  </div>
</template>