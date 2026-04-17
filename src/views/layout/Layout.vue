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
          <!-- <el-menu-item index="/admin/dish">
            <el-icon><Food /></el-icon>
            <span>菜品管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/setmeal">
            <el-icon><Box /></el-icon>
            <span>套餐管理</span>
          </el-menu-item> -->
          <el-menu-item index="/admin/order">
            <el-icon><List /></el-icon>
            <span>传统订单</span>
          </el-menu-item>
          <el-menu-item index="/admin/service-order">
            <el-icon><Tickets /></el-icon>
            <span>服务订单</span>
          </el-menu-item>
          <el-menu-item index="/admin/runner">
            <el-icon><UserFilled /></el-icon>
            <span>跑腿员管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/report">
            <el-icon><TrendCharts /></el-icon>
            <span>数据统计</span>
          </el-menu-item>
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
          <span class="admin-label">系统管理员</span>
          <el-button type="primary" @click="handleLogout">退出登录</el-button>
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
import { useUserStore } from '@/stores/user'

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
}

.header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.username {
  color: #606266;
}

.admin-label {
  color: #606266;
  font-weight: 500;
}

.avatar {
  font-size: 24px;
  cursor: pointer;
  color: #409EFF;
}

.main {
  background-color: #f0f2f5;
  padding: 20px;
}
</style>
