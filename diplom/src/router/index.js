// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { useUniversityStore } from '../stores/universityStore'

const LoginView = () => import('../views/LoginView.vue')
const StudentView = () => import('../views/StudentView.vue')
const TeacherView = () => import('../views/TeacherView.vue')
const DispatcherView = () => import('../views/DispatcherView.vue')

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView
    },
    {
      path: '/student',
      name: 'student',
      component: StudentView,
      meta: { requiresAuth: true, userType: 'student' }
    },
    {
      path: '/teacher',
      name: 'teacher',
      component: TeacherView,
      meta: { requiresAuth: true, userType: 'teacher' }
    },
    {
      path: '/dispatcher',
      name: 'dispatcher',
      component: DispatcherView,
      meta: { requiresAuth: true, userType: 'dispatcher' }
    }
  ]
})

router.beforeEach((to, from, next) => {
  const store = useUniversityStore()
  
  console.log('Navigation guard:', { to: to.path, authenticated: store.isAuthenticated })
  
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!store.isAuthenticated) {
      next('/')
    } else if (to.meta.userType && to.meta.userType !== store.currentUserType) {
      next(`/${store.currentUserType}`)
    } else {
      next()
    }
  } else {
    if (store.isAuthenticated && to.path === '/') {
      next(`/${store.currentUserType}`)
    } else {
      next()
    }
  }
})

export default router