import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/views/layout/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Dashboard.vue'),
        meta: { title: '工作台', icon: 'Odometer' }
      },
      {
        path: 'admin/employee',
        name: 'Employee',
        component: () => import('@/views/admin/Employee.vue'),
        meta: { title: '员工管理', icon: 'User' }
      },
      {
        path: 'admin/category',
        name: 'Category',
        component: () => import('@/views/admin/Category.vue'),
        meta: { title: '服务分类', icon: 'Menu' }
      },
      // {
      //   path: 'admin/dish',
      //   name: 'Dish',
      //   component: () => import('@/views/admin/Dish.vue'),
      //   meta: { title: '菜品管理', icon: 'Food' }
      // },
      // {
      //   path: 'admin/setmeal',
      //   name: 'Setmeal',
      //   component: () => import('@/views/admin/Setmeal.vue'),
      //   meta: { title: '套餐管理', icon: 'Box' }
      // },
      {
        path: 'admin/order',
        name: 'Order',
        component: () => import('@/views/admin/Order.vue'),
        meta: { title: '传统订单', icon: 'List' }
      },
      {
        path: 'admin/service-order',
        name: 'ServiceOrder',
        component: () => import('@/views/admin/ServiceOrder.vue'),
        meta: { title: '服务订单', icon: 'Tickets' }
      },
      {
        path: 'admin/runner',
        name: 'Runner',
        component: () => import('@/views/admin/Runner.vue'),
        meta: { title: '跑腿员管理', icon: 'UserFilled' }
      },
      {
        path: 'admin/runner/add',
        name: 'RunnerAdd',
        component: () => import('@/views/admin/RunnerAdd.vue'),
        meta: { title: '添加跑腿员', icon: 'UserFilled' }
      },
      {
        path: 'admin/report',
        name: 'Report',
        component: () => import('@/views/admin/Report.vue'),
        meta: { title: '数据统计', icon: 'TrendCharts' }
      },
      {
        path: 'common/shop',
        name: 'Shop',
        component: () => import('@/views/common/Shop.vue'),
        meta: { title: '店铺管理', icon: 'Shop' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.path === '/login') {
    next()
  } else {
    if (userStore.token) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router
