import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import axios from 'axios'
import { useAuthStore } from './stores/auth.store' 


// === KONFIGURASI AXIOS (INTERCEPTOR) ===
// nempelin Token ke setiap Request
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Tempel Token di Header Authorization
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const app = createApp(App)
const pinia = createPinia() 

app.use(pinia)
app.use(router)

const authStore = useAuthStore();
authStore.initialize(); // Baca token saat aplikasi start

app.mount('#app')
