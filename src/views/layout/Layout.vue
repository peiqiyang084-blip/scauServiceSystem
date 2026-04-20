<template>
  <el-container class="layout-container">
    <el-aside width="220px" class="aside">
      <div class="logo">
        <h3>花农跑腿帮</h3>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <span>工作台</span>
        </el-menu-item>
        
        <!-- 新增：消息通知菜单 -->
        <el-menu-item index="/notification">
          <el-icon><Bell /></el-icon>
          <span>消息通知</span>
        </el-menu-item>

        <el-sub-menu index="admin">
          <template #title>
            <el-icon><Menu /></el-icon>
            <span>管理模块</span>
          </template>
          <el-menu-item index="/admin/employee">
            <el-icon><User /></el-icon>
            <span>员工管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/category">
            <el-icon><Menu /></el-icon>
            <span>服务分类</span>
          </el-menu-item>
          
          <el-menu-item index="/admin/service-order">
            <el-icon><Tickets /></el-icon>
            <span>服务订单</span>
          </el-menu-item>
          <el-menu-item index="/admin/runner">
            <el-icon><UserFilled /></el-icon>
            <span>跑腿员管理</span>
          </el-menu-item>
          
          <!-- 修改：数据统计改为子菜单 -->
          <el-sub-menu index="/report">
            <template #title>
              <el-icon><DataAnalysis /></el-icon>
              <span>数据统计</span>
            </template>
            <el-menu-item index="/report/dashboard">
              <el-icon><Odometer /></el-icon>
              <span>数据概览</span>
            </el-menu-item>
            <el-menu-item index="/report/runner-performance">
              <el-icon><User /></el-icon>
              <span>跑腿员业绩</span>
            </el-menu-item>
          </el-sub-menu>
        </el-sub-menu>
        
        <el-menu-item index="/common/shop">
          <el-icon><Shop /></el-icon>
          <span>店铺管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    
    <el-container>
      <el-header class="header">
        <div class="header-right">
          <!-- 新增：通知铃铛组件 -->
          <notification-bell />
          
          <span class="admin-label">系统管理员</span>
          <el-button type="primary" link @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>
      
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { 
  Odometer, 
  Menu, 
  User, 
  Tickets, 
  UserFilled, 
  Shop, 
  Bell, 
  DataAnalysis 
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
// 引入通知铃铛组件
import NotificationBell from '@/components/NotificationBell.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    router.push('/login')
  })
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.aside {
  background-color: #304156;
  overflow-x: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2b3a4c;
}

.logo h3 {
  color: #fff;
  font-size: 18px;
  margin: 0;
}

.header {
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0,21,41,.08);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.admin-label {
  color: #606266;
  font-weight: 500;
}

.main {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}
</style>