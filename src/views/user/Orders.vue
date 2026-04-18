<template>
  <div class="orders-container">
    <el-card>
      <template #header>
        <h3>我的订单</h3>
      </template>
      
      <!-- Tab 切换 -->
      <el-tabs v-model="activeTab" @tab-click="handleTabChange">
        <el-tab-pane label="全部" name="all"></el-tab-pane>
        <el-tab-pane label="待接单" name="0"></el-tab-pane>
        <el-tab-pane label="进行中" name="1"></el-tab-pane>
        <el-tab-pane label="已完成" name="2"></el-tab-pane>
        <el-tab-pane label="已取消" name="3"></el-tab-pane>
      </el-tabs>
      
      <!-- 订单列表 -->
      <div class="orders-list">
        <el-empty v-if="orderList.length === 0" description="暂无订单" />
        
        <div v-for="order in orderList" :key="order.id" class="order-card">
          <el-card class="order-item" shadow="hover">
            <div class="order-header">
              <div class="order-info">
                <span class="order-no">订单号：{{ order.orderNo || '无' }}</span>
                <el-tag :type="getStatusType(order.status)" size="small">
                  {{ getStatusText(order.status) }}
                </el-tag>
              </div>
              <div class="order-time">{{ order.createTime }}</div>
            </div>
            
            <div class="order-content">
              <div class="service-info">
                <p><strong>服务类型：</strong>{{ order.categoryName }}</p>
                <p><strong>服务费用：</strong>¥{{ order.serviceFee }}</p>
                <p><strong>联系人：</strong>{{ order.contactName }}</p>
                <p><strong>联系电话：</strong>{{ order.phone }}</p>
                <p><strong>宿舍地址：</strong>{{ order.dormitoryAddress }}</p>
                <p><strong>取货地点：</strong>{{ order.pickupLocation }}</p>
              </div>
              
              <div class="order-actions">
                <el-button type="primary" link @click="viewDetail(order)">查看详情</el-button>
                <el-button 
                  v-if="order.status === 0" 
                  type="danger" 
                  link 
                  @click="cancelOrder(order)"
                >
                  取消订单
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>
      
      <!-- 分页 -->
      <div class="pagination-container" v-if="total > 0">
        <el-pagination
          v-model:current-page="searchForm.page"
          v-model:page-size="searchForm.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadData"
          @current-change="loadData"
        />
      </div>
    </el-card>
    
    <!-- 订单详情对话框 -->
    <el-dialog v-model="detailVisible" title="订单详情" width="600px">
      <el-descriptions :column="1" border v-if="orderDetail">
        <el-descriptions-item label="订单号">{{ orderDetail.orderNo || '无' }}</el-descriptions-item>
        <el-descriptions-item label="服务类型">{{ orderDetail.categoryName }}</el-descriptions-item>
        <el-descriptions-item label="服务费用">¥{{ orderDetail.serviceFee }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ orderDetail.contactName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ orderDetail.phone }}</el-descriptions-item>
        <el-descriptions-item label="宿舍地址">{{ orderDetail.dormitoryAddress }}</el-descriptions-item>
        <el-descriptions-item label="取货地点">{{ orderDetail.pickupLocation }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusType(orderDetail.status)">
            {{ getStatusText(orderDetail.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="服务描述">{{ orderDetail.serviceDescription || '无' }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ orderDetail.remark || '无' }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ orderDetail.createTime }}</el-descriptions-item>
        <el-descriptions-item v-if="orderDetail.completeTime" label="完成时间">{{ orderDetail.completeTime }}</el-descriptions-item>
        <el-descriptions-item v-if="orderDetail.cancelReason" label="取消原因">{{ orderDetail.cancelReason }}</el-descriptions-item>
        <el-descriptions-item v-if="orderDetail.runnerName" label="跑腿员">{{ orderDetail.runnerName }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
    
    <!-- 取消订单对话框 -->
    <el-dialog v-model="cancelVisible" title="取消订单" width="400px">
      <el-form :model="cancelForm" label-width="80px">
        <el-form-item label="取消原因">
          <el-input v-model="cancelForm.cancelReason" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancelVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCancel">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { serviceOrderApi } from '@/api/serviceOrder'

const activeTab = ref('all')
const orderList = ref([])
const total = ref(0)
const detailVisible = ref(false)
const cancelVisible = ref(false)
const orderDetail = ref(null)
const currentOrderId = ref(null)

const searchForm = reactive({
  page: 1,
  pageSize: 10,
  status: null
})

const cancelForm = reactive({
  cancelReason: ''
})

const loadData = async () => {
  try {
    const params = { ...searchForm }
    if (activeTab.value !== 'all') {
      params.status = parseInt(activeTab.value)
    } else {
      delete params.status
    }
    
    const res = await serviceOrderApi.userPage(params)
    orderList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    console.error(error)
  }
}

const handleTabChange = () => {
  searchForm.page = 1
  loadData()
}

const getStatusType = (status) => {
  const typeMap = {
    0: 'info',
    1: 'primary', 
    2: 'success',
    3: 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    0: '待接单',
    1: '进行中',
    2: '已完成', 
    3: '已取消'
  }
  return textMap[status] || '未知'
}

const viewDetail = async (order) => {
  try {
    const res = await serviceOrderApi.userGetById(order.id)
    orderDetail.value = res.data
    detailVisible.value = true
  } catch (error) {
    console.error(error)
  }
}

const cancelOrder = (order) => {
  currentOrderId.value = order.id
  cancelForm.cancelReason = ''
  cancelVisible.value = true
}

const submitCancel = async () => {
  if (!cancelForm.cancelReason.trim()) {
    ElMessage.warning('请输入取消原因')
    return
  }
  
  try {
    await serviceOrderApi.userCancel(currentOrderId.value, cancelForm.cancelReason)
    ElMessage.success('取消成功')
    cancelVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.orders-container {
  max-width: 1000px;
  margin: 0 auto;
}

.orders-list {
  margin-top: 20px;
}

.order-card {
  margin-bottom: 15px;
}

.order-item {
  border-radius: 8px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.order-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.order-no {
  font-weight: bold;
  color: #333;
}

.order-time {
  color: #999;
  font-size: 14px;
}

.order-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.service-info {
  flex: 1;
}

.service-info p {
  margin: 5px 0;
  color: #666;
}

.order-actions {
  margin-left: 20px;
}

.pagination-container {
  margin-top: 20px;
  text-align: center;
}
</style>