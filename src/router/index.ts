import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import AirplaneListView from '../views/AirplanesView.vue';
import AirplaneRegisterView from '../views/AirplaneRegisterView.vue';

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/airplanes', name: 'airplanes', component: AirplaneListView },
  { path: '/airplanes/create', name: 'create-airplane', component: AirplaneRegisterView },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
