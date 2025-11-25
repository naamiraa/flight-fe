import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import AirplaneListView from '../views/airplane/AirplanesView.vue';
import AirplaneDetailView from '../views/airplane/AirplaneDetailView.vue';
import AirplaneRegisterView from '../views/airplane/AirplaneRegisterView.vue';
import FlightView from '@/views/flight/FlightView.vue';
import CreateFlightView from '@/views/flight/CreateFlightView.vue';
import FlightEditView from '@/views/flight/FlightEditView.vue';
import FlightDetailView from '@/views/flight/FlightDetailView.vue';
import BookingsView from '@/views/booking/BookingsView.vue';
import CreateBookingView from '@/views/booking/CreateBookingView.vue';
import BookingDetailView from '@/views/booking/BookingDetailView.vue';
import BookingEditView from '@/views/booking/BookingEditView.vue';
import BookingStatisticsView from '@/views/booking/BookingStatisticsView.vue';
import BillListView from '@/views/bill/BillListView.vue';
import BillDetailView from '@/views/bill/BillDetailView.vue';

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/airplanes', name: 'airplanes', component: AirplaneListView },
  { path: '/airplanes/create', name: 'create-airplane', component: AirplaneRegisterView },
  { path: '/airplanes/:id', name: 'detail-airplane', component: AirplaneDetailView }, 


  { path: '/flight/all', name: 'flight', component: FlightView },
  { path: '/flight/create', name: 'create-flights', component: CreateFlightView },
  { path: '/flight/:id/edit', name: 'edit-flight', component: FlightEditView},
  { path: '/flight/:id', name: 'detail-flight', component: FlightDetailView }, 


  { path: '/bookings', name: 'booking', component: BookingsView },
  { path: '/bookings/create', name: 'create-booking', component: CreateBookingView },
  { path: '/bookings/:id/update', name: 'update-booking', component: BookingEditView},
  { path: '/bookings/:id', name: 'detail-booking', component: BookingDetailView }, 


  {
    path: '/statistics/booking',
    name: 'booking-statistics',
    component: BookingStatisticsView 
  },

  // --- LOGIN SUCCESS (SSO CALLBACK) ---
  // Ini akan nangkep /login-success, /login-success/auth, /login-success/auth/auth, dll
  // soalnya kl pake biasa gbs
  {
    path: '/login-success/:pathMatch(.*)*', 
    name: 'LoginSuccess',
    component: () => import('../views/LoginSuccess.vue') 
  },


  { path: '/bills', name: 'bill', component: BillListView },

  { path: '/bills/:id', name: 'detail-bill', component: BillDetailView }, 


];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
