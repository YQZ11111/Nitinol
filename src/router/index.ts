import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/home/home.vue'
import AboutView from '../views/about/about.vue'
import AiView from '../views/ai/ai.vue'
import AppointmentView from '../views/appointment/appointment.vue'
import LoginView from '../views/login/login.vue'
import ProfileView from '../views/profile/profile.vue'
import NotFoundView from '../views/notfound/notfound.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      component: AboutView,
    },
    {
      path: '/ai',
      name: 'ai',
      component: AiView,
    },
    {
      path: '/appointment',
      name: 'appointment',
      component: AppointmentView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
    },
    {
      path: '/404',
      name: 'notfound',
      component: NotFoundView,
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/404',
    },
  ],
})

export default router
