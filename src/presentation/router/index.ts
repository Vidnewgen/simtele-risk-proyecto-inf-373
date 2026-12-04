import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/homeview.vue'
import Module1View from '../views/modules/Module1View.vue'
import Module2View from '../views/modules/Module2View.vue'
import Module3View from '../views/modules/Module3View.vue'
import Module4View from '../views/modules/Module4View.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/modulo-1', name: 'module1', component: Module1View },
    { path: '/modulo-2', name: 'module2', component: Module2View },
    { path: '/modulo-3', name: 'module3', component: Module3View },
    { path: '/modulo-4', name: 'module4', component: Module4View },
    { path: '/modulo/:id(\\d)', redirect: (to) => `/modulo-${to.params.id}` },
  ],
})

export default router