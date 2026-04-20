<template>
  <div class="dashboard-container">
    <!-- 顶部操作栏 -->
    <el-card class="filter-card">
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        :shortcuts="shortcuts"
        @change="handleDateChange"
      />
      <el-button type="primary" :icon="Refresh" @click="fetchAllData" style="margin-left: 10px">
        刷新
      </el-button>
      <el-button type="success" :icon="Download" @click="handleExport" style="margin-left: 10px">
        导出报表
      </el-button>
    </el-card>

    <!-- 关键指标卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">总营业额</div>
            <div class="stat-value">¥{{ summary.turnover.toFixed(2) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">总订单数</div>
            <div class="stat-value">{{ summary.orderCount }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">订单完成率</div>
            <div class="stat-value">{{ (summary.completionRate * 100).toFixed(1) }}%</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">新增用户</div>
            <div class="stat-value">{{ summary.newUsers }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card>
          <div ref="turnoverChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div ref="orderChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card>
          <div ref="userChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div ref="top10ChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Download } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import {
  getTurnoverStatistics,
  getUserStatistics,
  getOrderStatistics,
  getTop10Statistics,
  exportBusinessData
} from '@/api/report'

// 日期范围默认最近7天
const dateRange = ref([
  dayjs().subtract(6, 'day').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD')
])

const shortcuts = [
  {
    text: '最近一周',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
      return [start, end]
    },
  },
  {
    text: '最近一个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      return [start, end]
    },
  },
]

const summary = reactive({
  turnover: 0,
  orderCount: 0,
  completionRate: 0,
  newUsers: 0
})

// Chart Refs
const turnoverChartRef = ref(null)
const orderChartRef = ref(null)
const userChartRef = ref(null)
const top10ChartRef = ref(null)

let turnoverChart = null
let orderChart = null
let userChart = null
let top10Chart = null

// 初始化图表实例
const initCharts = () => {
  if (turnoverChartRef.value) turnoverChart = echarts.init(turnoverChartRef.value)
  if (orderChartRef.value) orderChart = echarts.init(orderChartRef.value)
  if (userChartRef.value) userChart = echarts.init(userChartRef.value)
  if (top10ChartRef.value) top10Chart = echarts.init(top10ChartRef.value)
}

// 获取数据并渲染
const fetchAllData = async () => {
  const params = {
    begin: dateRange.value[0],
    end: dateRange.value[1]
  }

  try {
    // 并行请求
    const [turnoverRes, userRes, orderRes, top10Res] = await Promise.all([
      getTurnoverStatistics(params),
      getUserStatistics(params),
      getOrderStatistics(params),
      getTop10Statistics(params)
    ])

    // 处理营业额数据
    const tData = turnoverRes.data
    summary.turnover = tData.totalTurnover || 0
    renderTurnoverChart(tData)

    // 处理用户数据
    const uData = userRes.data
    summary.newUsers = uData.totalUser || 0
    renderUserChart(uData)

    // 处理订单数据
    const oData = orderRes.data
    summary.orderCount = oData.totalOrderCount || 0
    summary.completionRate = oData.orderCompletionRate || 0
    renderOrderChart(oData)

    // 处理Top10数据
    renderTop10Chart(top10Res.data)

  } catch (error) {
    ElMessage.error('获取统计数据失败')
    console.error(error)
  }
}

// 渲染营业额趋势图
const renderTurnoverChart = (data) => {
  if (!turnoverChart) return
  const dates = data.dateList ? data.dateList.split(',') : []
  const values = data.turnoverList ? data.turnoverList.split(',').map(Number) : []
  
  const option = {
    title: { text: '营业额趋势', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' } },
    series: [{
      name: '营业额',
      type: 'line',
      data: values,
      smooth: true,
      areaStyle: { opacity: 0.3 },
      itemStyle: { color: '#1890ff' }
    }]
  }
  turnoverChart.setOption(option)
}

// 渲染订单统计图
const renderOrderChart = (data) => {
  if (!orderChart) return
  const dates = data.dateList ? data.dateList.split(',') : []
  const totalOrders = data.orderCountList ? data.orderCountList.split(',').map(Number) : []
  const validOrders = data.validOrderCountList ? data.validOrderCountList.split(',').map(Number) : []

  const option = {
    title: { text: '订单统计', left: 'center' },
    tooltip: { trigger: 'axis' },
    legend: { data: ['总订单数', '有效订单'], bottom: 0 },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    series: [
      {
        name: '总订单数',
        type: 'line',
        data: totalOrders,
        itemStyle: { color: '#409eff' }
      },
      {
        name: '有效订单',
        type: 'line',
        data: validOrders,
        itemStyle: { color: '#67c23a' }
      }
    ]
  }
  orderChart.setOption(option)
}

// 渲染用户增长图
const renderUserChart = (data) => {
  if (!userChart) return
  const dates = data.dateList ? data.dateList.split(',') : []
  const users = data.userList ? data.userList.split(',').map(Number) : []

  const option = {
    title: { text: '用户增长', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    series: [{
      name: '新增用户',
      type: 'bar',
      data: users,
      itemStyle: { color: '#e6a23c' }
    }]
  }
  userChart.setOption(option)
}

// 渲染销量排名Top10
const renderTop10Chart = (data) => {
  if (!top10Chart) return
  // 后端返回可能是字符串 "A,B,C" 或数组，需兼容处理
  let names = []
  let numbers = []
  
  if (typeof data.nameList === 'string') {
    names = data.nameList.split(',')
    numbers = data.numberList.split(',').map(Number)
  } else if (Array.isArray(data.nameList)) {
    names = data.nameList
    numbers = data.numberList
  }

  // 反转数组以便在横向柱状图中从上到下显示排名1-10
  names.reverse()
  numbers.reverse()

  const option = {
    title: { text: '服务分类销量 Top10', left: 'center' },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value' },
    yAxis: { type: 'category', data: names },
    series: [{
      name: '销量',
      type: 'bar',
      data: numbers,
      itemStyle: { color: '#909399' },
      label: { show: true, position: 'right' }
    }]
  }
  top10Chart.setOption(option)
}

const handleDateChange = () => {
  fetchAllData()
}

const handleExport = async () => {
  try {
    const res = await exportBusinessData({
      begin: dateRange.value[0],
      end: dateRange.value[1]
    })
    
    const blob = new Blob([res], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `运营数据报表_${dayjs().format('YYYY-MM-DD')}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  nextTick(() => {
    initCharts()
    fetchAllData()
  })
  
  // 窗口 resize 时重绘图表
  window.addEventListener('resize', () => {
    turnoverChart?.resize()
    orderChart?.resize()
    userChart?.resize()
    top10Chart?.resize()
  })
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background-color: #f0f2f5;
  min-height: 100vh;
}
.filter-card {
  margin-bottom: 20px;
}
.stat-cards {
  margin-bottom: 20px;
}
.stat-item {
  text-align: center;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}
.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}
.chart-row {
  margin-bottom: 20px;
}
</style>