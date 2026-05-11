import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ProjectDetailView from '../views/ProjectDetailView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import AdminWrapperView from '../views/admin/AdminWrapperView.vue'
import AdminDashboardView from '../views/admin/AdminDashboardView.vue'
import AdminProjectsView from '../views/admin/AdminProjectsView.vue'
import AdminProjectDetailView from '../views/admin/AdminProjectDetailView.vue'
import AdminMealsView from '../views/admin/AdminMealsView.vue'
import AdminMenusView from '../views/admin/AdminMenusView.vue'
import AdminTransfersView from '../views/admin/AdminTransfersView.vue'
import AdminUsersView from '../views/admin/AdminUsersView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/projects/:id',
      name: 'project-detail',
      component: ProjectDetailView
    },
    {
      path: '/admin',
      component: AdminWrapperView,
      redirect: '/admin/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: AdminDashboardView
        },
        {
          path: 'projects',
          name: 'admin-projects',
          component: AdminProjectsView
        },
        {
          path: 'projects/:id',
          name: 'admin-project-detail',
          component: AdminProjectDetailView
        },
        {
          path: 'meals',
          name: 'admin-meals',
          component: AdminMealsView
        },
        {
          path: 'menus',
          name: 'admin-menus',
          component: AdminMenusView
        },
        {
          path: 'transfers',
          name: 'admin-transfers',
          component: AdminTransfersView
        },
        {
          path: 'users',
          name: 'admin-users',
          component: AdminUsersView
        },
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView
    }
  ]
})

export default router
