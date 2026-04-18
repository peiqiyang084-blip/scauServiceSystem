<template>
  <div class="user-layout">
    <el-container style="height: 100vh">
      <!-- 顶部导航 -->
      <el-header class="user-header">
        <div class="header-content">
          <div class="logo">
            <h3>花农跑腿帮</h3>
          </div>
          <el-menu 
            :default-active="$route.path" 
            class="user-menu" 
            mode="horizontal"
            router
          >
            <el-menu-item index="/user/home">首页</el-menu-item>
            <el-menu-item index="/user/orders">我的订单</el-menu-item>
            <el-menu-item index="/user/addressBook">地址簿</el-menu-item>
            <el-menu-item index="/user/profile">个人中心</el-menu-item>
          </el-menu>
          <div class="user-actions">
            <el-button type="text" @click="handleLogout">退出登录</el-button>
          </div>
        </div>
      </el-header>
      
      <!-- 主要内容区域 -->
      <el-main class="user-main">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
    userStore.logout()
    router.push('/user/login')
  } catch (error) {
    // 用户取消
  }
}
</script>

<style scoped>
.user-layout {
  background-color: #f5f5f5;
}

.user-header {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0;
}

.header-content {
  display: flex;
  align-items: center;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.logo {
  margin-right: 40px;
}

.logo h3 {
  margin: 0;
  color: #409eff;
}

.user-menu {
  flex: 1;
  border-bottom: none;
}

.user-actions {
  margin-left: 20px;
}

.user-main {
  padding: 20px;
  background-color: #f5f5f5;
}
</style>