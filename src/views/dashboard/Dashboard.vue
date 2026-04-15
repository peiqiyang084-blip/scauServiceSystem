<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409EFF">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.newUsers || 0 }}</div>
              <div class="stat-label">新增用户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67C23A">
              <el-icon><List /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.completedOrders || 0 }}</div>
              <div class="stat-label">完成订单</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #E6A23C">
              <el-icon><Tickets /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.serviceOrders || 0 }}</div>
              <div class="stat-label">服务订单</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ statistics.turnover || 0 }}</div>
              <div class="stat-label">营业额</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>订单趋势</span>
              <el-radio-group v-model="orderDays" size="small">
                <el-radio-button label="7">近7天</el-radio-button>
                <el-radio-button label="30">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="orderChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>热门菜品 TOP10</span>
            </div>
          </template>
          <div ref="dishChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import * as echarts from 'echarts'
import { reportApi } from '@/api/report'
import dayjs from 'dayjs'

const statistics = ref({
  newUsers: 0,
  completedOrders: 0,
  serviceOrders: 0,
  turnover: 0
})

const orderDays = ref('7')
const orderChartRef = ref(null)
const dishChartRef = ref(null)
let orderChart = null
let dishChart = null

const loadStatistics = async () => {
  const endDate = dayjs().format('YYYY-MM-DD')
  const startDate = dayjs().subtract(parseInt(orderDays.value), 'day').format('YYYY-MM-DD')
  
  try {
    const [turnoverRes, userRes, ordersRes] = await Promise.all([
      reportApi.turnover(startDate, endDate),
      reportApi.user(startDate, endDate),
      reportApi.orders(startDate, endDate)
    ])
    
    statistics.value = {
      turnover: turnoverRes.data?.turnover || 0,
      newUsers: userRes.data?.newUsers || 0,
      completedOrders: ordersRes.data?.completedOrders || 0,
      serviceOrders: 0
    }
  } catch (error) {
    console.error(error)
  }
}

const initOrderChart = () => {
  if (!orderChartRef.value) return
  
  orderChart = echarts.init(orderChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '订单数',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210],
        smooth: true,
        itemStyle: { color: '#409EFF' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        }
      }
    ]
  }
  orderChart.setOption(option)
}

const initDishChart = () => {
  if (!dishChartRef.value) return
  
  dishChart = echarts.init(dishChartRef.value)
  const option = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category',
      data: ['宫保鸡丁', '鱼香肉丝', '麻婆豆腐', '红烧肉', '糖醋排骨']
    },
    series: [
      {
        name: '销量',
        type: 'bar',
        data: [320, 280, 250, 220, 180],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#67C23A' },
            { offset: 1, color: '#95D475' }
          ])
        }
      }
    ]
  }
  dishChart.setOption(option)
}

watch(orderDays, () => {
  loadStatistics()
})

onMounted(() => {
  loadStatistics()
  initOrderChart()
  initDishChart()
  
  window.addEventListener('resize', () => {
    orderChart?.resize()
    dishChart?.resize()
  })
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stat-card {
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
