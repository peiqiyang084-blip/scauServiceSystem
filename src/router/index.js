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
    path: '/user/login',
    name: 'UserLogin',
    component: () => import('@/views/user/Login.vue'),
    meta: { title: '用户登录' }
  },
  {
    path: '/user',
    component: () => import('@/views/user/Layout.vue'),
    redirect: '/user/home',
    children: [
      {
        path: 'home',
        name: 'UserHome',
        component: () => import('@/views/user/Home.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'order/:categoryId',
        name: 'UserOrder',
        component: () => import('@/views/user/Order.vue'),
        meta: { title: '下单' }
      },
      {
        path: 'orders',
        name: 'UserOrders',
        component: () => import('@/views/user/Orders.vue'),
        meta: { title: '我的订单' }
      },
      {
        path: 'addressBook',
        name: 'UserAddressBook',
        component: () => import('@/views/user/AddressBook.vue'),
        meta: { title: '地址簿' }
      },
      {
        path: 'profile',
        name: 'UserProfile',
        component: () => import('@/views/user/Profile.vue'),
        meta: { title: '个人中心' }
      }
    ]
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
      {
        path: 'admin/service-order',
        name: 'ServiceOrder',
        component: () => import('@/views/admin/ServiceOrder.vue'),
        meta: { title: '订单管理', icon: 'Tickets' }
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
      // 新增：消息通知路由
      {
        path: 'notification',
        name: 'Notification',
        component: () => import('@/views/Notification/index.vue'),
        meta: { title: '消息通知', icon: 'Bell' }
      },
      // 修改：数据统计路由改为嵌套结构
      {
        path: 'report',
        name: 'Report',
        meta: { title: '数据统计', icon: 'DataAnalysis' },
        children: [
          {
            path: 'dashboard',
            name: 'ReportDashboard',
            component: () => import('@/views/Report/Dashboard.vue'),
            meta: { title: '数据概览', icon: 'Odometer' }
          },
          {
            path: 'runner-performance',
            name: 'RunnerPerformance',
            component: () => import('@/views/Report/RunnerPerformance.vue'),
            meta: { title: '跑腿员业绩', icon: 'User' }
          }
        ]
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
  
  if (to.path.startsWith('/admin') && to.path !== '/admin/login') {
    if (userStore.token) {
      next()
    } else {
      next('/admin/login')
    }
    return
  }
  
  if (to.path.startsWith('/user') && to.path !== '/user/login') {
    if (userStore.token) {
      next()
    } else {
      next('/user/login')
    }
    return
  }
  
  if (to.path === '/login' || to.path === '/admin/login' || to.path === '/user/login') {
    if (userStore.token) {
      if (to.path.includes('admin')) {
        next('/dashboard')
      } else if (to.path.includes('user')) {
        next('/user/home')
      } else {
        next('/dashboard')
      }
    } else {
      next()
    }
    return
  }
  
  next()
})

export default router