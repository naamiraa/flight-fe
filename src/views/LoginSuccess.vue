<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store.ts';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

onMounted(async () => {

  console.log("HALAMAN LOGIN SUCCESS KELOAD!!!"); 
  console.log("Query URL:", route.query);
  const ottCode = route.query.code || route.query.ott; 

  if (ottCode) {
    const success = await authStore.exchangeToken(ottCode as string);
    
    if (success) {
      router.push('/'); 
    } else {
      alert("Gagal login!");
      router.push('/');
    }
  } else {
    router.push('/'); 
  }
});
</script>

<template>
  <div class="loading-screen">
    <h2>Sedang memproses login...</h2>
    </div>
</template>