import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import AirplaneListView from '../views/airplane/AirplanesView.vue';
import AirplaneDetailView from '../views/airplane/AirplaneDetailView.vue';
import AirplaneRegisterView from '../views/airplane/AirplaneRegisterView.vue';
import AirplaneEditView from '@/views/airplane/AirplaneEditView.vue';
import FlightView from '@/views/flight/FlightView.vue';

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/airplanes', name: 'airplanes', component: AirplaneListView },
  { path: '/airplanes/create', name: 'create-airplane', component: AirplaneRegisterView },
  { path: '/airplanes/:id', name: 'detail-airplane', component: AirplaneDetailView }, 
  { path: '/airplanes/:id/edit', name: 'edit-airplane', component: AirplaneEditView },


  { path: '/flights', name: 'flights', component: FlightView },

];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
