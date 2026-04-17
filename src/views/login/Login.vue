<template>
  <div class="login-container">
    <div class="decorative-leaf">🍃</div>
    <el-card class="login-card">
      <template #header>
        <h2 class="login-title">花农跑腿帮 - 管理后台</h2>
      </template>
      
      <el-form :model="loginForm" :rules="rules" ref="formRef" class="login-form">
        <el-form-item prop="username" class="form-item">
          <el-input 
            v-model="loginForm.username" 
            placeholder="用户名"
            prefix-icon="User"
            size="large"
          />
        </el-form-item>
        
        <el-form-item prop="password" class="form-item">
          <el-input 
            v-model="loginForm.password" 
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            size="large"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item class="form-item">
          <el-button 
            type="primary" 
            size="large"
            :loading="loading"
            @click="handleLogin"
            style="width: 100%"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { employeeApi } from '@/api/employee'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await employeeApi.login(loginForm)
        userStore.setToken(res.data.token)
        userStore.setUserInfo(res.data)
        ElMessage.success('登录成功')
        router.push('/')
      } catch (error) {
        console.error(error)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: url('@/assets/login-bg.png') no-repeat center center fixed;
  background-size: cover;
  position: relative;
}

.login-card {
  width: 400px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 10px 40px rgba(196, 74, 48, 0.15), 0 5px 20px rgba(196, 74, 48, 0.1);
  position: absolute;
  left: 50%;
  top: 75%;
  transform: translate(-50%, -50%);
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 1;
}

.login-title {
  text-align: center;
  color: #FFFFFF;
  font-size: 28px;
  margin-bottom: 15px;
  font-weight: 300;
  font-family: 'Arial', sans-serif;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* 输入框样式 */
:deep(.el-input) {
  --el-input-border-color: rgba(255, 255, 255, 0.5);
  --el-input-hover-border-color: rgba(255, 255, 255, 0.7);
  --el-input-focus-border-color: rgba(255, 255, 255, 0.9);
  width: 100%;
  margin-bottom: 10px;
}

:deep(.el-input__wrapper) {
  border: none;
  box-shadow: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
}

:deep(.el-input__inner) {
  background: transparent;
  border: none;
  border-radius: 15px;
  color: #FFFFFF;
  padding: 15px 20px 15px 50px;
  font-size: 16px;
  transition: all 0.3s ease;
  box-shadow: none;
}

:deep(.el-input__inner:focus) {
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

:deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.7);
  font-style: normal;
}

/* 输入框前缀图标样式 */
:deep(.el-input__prefix) {
  left: 15px;
  color: rgba(255, 255, 255, 0.8);
  pointer-events: none;
}

:deep(.el-input__prefix-inner) {
  display: flex;
  align-items: center;
}

/* 按钮样式 */
:deep(.el-button--primary) {
  background: linear-gradient(135deg, #C44A30, #B03A2E);
  border: none;
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(196, 74, 48, 0.3);
  transition: all 0.3s ease;
  width: 100%;
  padding: 12px;
  font-size: 16px;
  font-weight: 500;
  color: #FFFFFF;
}

:deep(.el-button--primary:hover) {
  background: linear-gradient(135deg, #A33A28, #8B2E24);
  box-shadow: 0 6px 20px rgba(196, 74, 48, 0.4);
  transform: translateY(-2px);
}

/* 装饰元素 */
.login-container::after {
  content: '🌸';
  position: absolute;
  top: 10%;
  left: 10%;
  font-size: 3rem;
  opacity: 0.4;
  pointer-events: none;
  animation: float 6s ease-in-out infinite;
}

.login-container::before {
  content: '🍃';
  position: absolute;
  bottom: 10%;
  right: 10%;
  font-size: 2.5rem;
  opacity: 0.3;
  pointer-events: none;
  animation: float 8s ease-in-out infinite reverse;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.login-form {
  width: 100%;
}

.form-item {
  width: 100%;
  margin-bottom: 20px;
}
</style>
