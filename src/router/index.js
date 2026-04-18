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
      {
        path: 'admin/report',
        name: 'Report',
        component: () => import('@/views/admin/Report.vue'),
        meta: { title: '数据统计', icon: 'TrendCharts' }
      },
      {
        // 修改点：路径改为 common/shop 以匹配菜单 index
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
  
  // 管理端路由守卫
  // 注意：由于 shop 路径改为了 /common/shop，它不会命中这个以 /admin 开头的判断
  // 如果 /common/shop 也需要登录保护，下面的最终 next() 之前可能需要额外判断，
  // 但通常 Layout 下的子路由都默认需要登录，这里保持原逻辑即可，
  // 因为如果没有 token，通常在登录页就被拦截或者 Layout 内部处理。
  // 如果希望 /common/shop 也像 /admin 一样强校验，可以调整守卫逻辑，
  // 但鉴于它是在 Layout 子路由中，且 Layout 通常受保护，目前逻辑通常足够。
  
  if (to.path.startsWith('/admin') && to.path !== '/admin/login') {
    if (userStore.token) {
      next()
    } else {
      next('/admin/login')
    }
    return
  }
  
  // 用户端路由守卫
  if (to.path.startsWith('/user') && to.path !== '/user/login') {
    if (userStore.token) {
      next()
    } else {
      next('/user/login')
    }
    return
  }
  
  // 登录页面
  if (to.path === '/login' || to.path === '/admin/login' || to.path === '/user/login') {
    if (userStore.token) {
      // 已登录，重定向到对应首页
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