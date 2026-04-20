import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import router from '@/router'

// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '/api',
  timeout: 10000
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    const userStore = useUserStore()
    const token = userStore.token
    
    if (token) {
      // 兼容多种 Header 格式，确保后端能收到 Token
      config.headers['Authorization'] = token 
      config.headers['token'] = token
    }
    
    return config
  },
  error => {
    console.error('Request Error:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    
    // 调试日志：确认后端返回结构
    // console.log('API Response:', res)

    // 【关键修改】根据实际后端返回，code: 1 表示成功
    // 同时兼容 code: 200, code: 0, success: true
    const isSuccess = 
      res.code === 1 || 
      res.code === 200 || 
      res.code === 0 || 
      res.success === true

    if (!isSuccess) {
      // 如果失败，显示后端返回的消息，如果没有消息则显示默认错误
      const errorMsg = res.msg || res.message || '系统错误'
      ElMessage({
        message: errorMsg,
        type: 'error',
        duration: 3000
      })
      return Promise.reject(new Error(errorMsg))
    } else {
      // 成功则直接返回整个响应对象，方便组件取 res.data
      return res
    }
  },
  error => {
    console.error('Response Error:', error)
    
    if (error.response) {
      const status = error.response.status
      
      if (status === 401) {
        ElMessage({
          message: '登录已过期，请重新登录',
          type: 'warning',
          duration: 2000
        })
        const userStore = useUserStore()
        userStore.logout()
        if (router.currentRoute.value.path !== '/login') {
          router.push('/login')
        }
      } else if (status === 403) {
        ElMessage({ message: '拒绝访问', type: 'error' })
      } else if (status === 404) {
        ElMessage({ message: '请求地址不存在', type: 'error' })
      } else if (status === 500) {
        ElMessage({ message: '服务器内部错误', type: 'error' })
      } else {
        ElMessage({ message: `连接错误 ${status}`, type: 'error' })
      }
    } else {
      ElMessage({ message: '网络连接异常', type: 'error' })
    }
    
    return Promise.reject(error)
  }
)

export default service