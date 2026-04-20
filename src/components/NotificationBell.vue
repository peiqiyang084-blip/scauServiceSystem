<template>
  <div class="notification-bell" ref="bellRef">
    <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="badge-item">
      <el-icon :size="20" class="bell-icon" @click="toggleDropdown">
        <Bell />
      </el-icon>
    </el-badge>

    <!-- 下拉面板 -->
    <transition name="el-zoom-in-top">
      <div v-if="visible" class="dropdown-panel">
        <div class="panel-header">
          <span>通知 ({{ unreadCount }})</span>
          <el-button link type="primary" size="small" @click="handleMarkAllRead">
            全部已读
          </el-button>
        </div>
        
        <el-scrollbar max-height="400px">
          <div v-if="notifications.length === 0" class="empty-state">
            暂无通知
          </div>
          <div 
            v-for="item in notifications" 
            :key="item.id" 
            class="notification-item"
            :class="{ 'is-unread': item.isRead === 0 }"
            @click="handleItemClick(item)"
          >
            <div class="item-icon">{{ getTypeIcon(item.type) }}</div>
            <div class="item-content">
              <div class="item-title">{{ item.title }}</div>
              <div class="item-time">{{ formatTime(item.createTime) }}</div>
            </div>
          </div>
        </el-scrollbar>
        
        <div class="panel-footer">
          <el-button link type="primary" @click="goToListPage">查看全部</el-button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Bell } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import { getNotifications, markAsRead, markAllAsRead, getUnreadCount } from '@/api/notification'
import { NOTIFICATION_TYPE_ICON } from '@/constants/notification'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const bellRef = ref(null)
const visible = ref(false)
const unreadCount = ref(0)
const notifications = ref([])
let timer = null

// 格式化时间
const formatTime = (time) => {
  return dayjs(time).format('MM-DD HH:mm')
}

// 获取类型图标
const getTypeIcon = (type) => {
  return NOTIFICATION_TYPE_ICON[type] || '🔔'
}

// 切换下拉面板
const toggleDropdown = () => {
  visible.value = !visible.value
  if (visible.value) {
    fetchNotifications()
  }
}

// 获取未读数量
const fetchUnreadCount = async () => {
  if (!userStore.token) return

  try {
    const res = await getUnreadCount()
    // 根据 request.js 的返回，res 是整个响应对象 { code: 1, data: 0, msg: null }
    // 所以未读数量在 res.data 中
    unreadCount.value = res.data !== undefined ? res.data : 0
  } catch (error) {
    // 静默失败，不弹窗，只打印日志
    console.warn('获取未读数量失败:', error)
  }
}

// 获取通知列表
const fetchNotifications = async () => {
  if (!userStore.token) return

  try {
    const res = await getNotifications({ pageSize: 10, pageNum: 1 })
    // 假设后端返回结构 { code: 1, data: { list: [], total: 0 } }
    // 如果后端直接返回 list 数组在 data 字段，则如下取值：
    const dataList = res.data?.list || res.data || []
    notifications.value = dataList
  } catch (error) {
    console.warn('获取通知列表失败:', error)
  }
}

// 点击通知项
const handleItemClick = async (item) => {
  if (item.isRead === 0) {
    try {
      await markAsRead(item.id)
      item.isRead = 1
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    } catch (error) {
      ElMessage.error('标记已读失败')
    }
  }
  
  // 根据 type 和 relatedId 跳转逻辑（示例）
  // if (item.type === 1 && item.relatedId) {
  //   router.push(`/order/detail/${item.relatedId}`)
  // }
  
  visible.value = false
}

// 全部标记已读
const handleMarkAllRead = async () => {
  try {
    await markAllAsRead()
    ElMessage.success('全部标记为已读')
    unreadCount.value = 0
    notifications.value.forEach(item => item.isRead = 1)
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 跳转到列表页
const goToListPage = () => {
  router.push('/notification')
  visible.value = false
}

// 点击外部关闭
const handleClickOutside = (event) => {
  if (bellRef.value && !bellRef.value.contains(event.target)) {
    visible.value = false
  }
}

// 轮询逻辑
const startPolling = () => {
  fetchUnreadCount()
  timer = setInterval(() => {
    fetchUnreadCount()
  }, 30000)
}

onMounted(() => {
  startPolling()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.notification-bell {
  position: relative;
  cursor: pointer;
  padding: 0 10px;
}

.badge-item :deep(.el-badge__content) {
  background-color: #ff4d4f;
}

.bell-icon {
  color: #606266;
  transition: color 0.3s;
}

.bell-icon:hover {
  color: #409eff;
}

.dropdown-panel {
  position: absolute;
  top: 40px;
  right: 0;
  width: 360px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  z-index: 2000;
  border: 1px solid #ebeef5;
}

.panel-header {
  padding: 10px 15px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 14px;
}

.notification-item {
  padding: 10px 15px;
  display: flex;
  align-items: flex-start;
  cursor: pointer;
  transition: background-color 0.3s;
  border-bottom: 1px solid #f0f0f0;
}

.notification-item:hover {
  background-color: #f5f7fa;
}

.notification-item.is-unread {
  background-color: #e6f7ff;
}

.item-icon {
  margin-right: 10px;
  font-size: 16px;
}

.item-content {
  flex: 1;
}

.item-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-time {
  font-size: 12px;
  color: #909399;
}

.empty-state {
  padding: 20px;
  text-align: center;
  color: #909399;
}

.panel-footer {
  padding: 10px;
  text-align: center;
  border-top: 1px solid #ebeef5;
}
</style>