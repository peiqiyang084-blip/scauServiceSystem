<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>数据统计报表</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="loadData"
          />
        </div>
      </template>
      
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="营业额统计" name="turnover">
          <div ref="turnoverChartRef" style="height: 400px"></div>
        </el-tab-pane>
        
        <el-tab-pane label="用户统计" name="user">
          <div ref="userChartRef" style="height: 400px"></div>
        </el-tab-pane>
        
        <el-tab-pane label="订单统计" name="orders">
          <div ref="ordersChartRef" style="height: 400px"></div>
        </el-tab-pane>
        
        <el-tab-pane label="热门菜品" name="top10">
          <div ref="top10ChartRef" style="height: 400px"></div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import { reportApi } from '@/api/report'
import dayjs from 'dayjs'

const activeTab = ref('turnover')
const dateRange = ref([
  dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD')
])

const turnoverChartRef = ref(null)
const userChartRef = ref(null)
const ordersChartRef = ref(null)
const top10ChartRef = ref(null)

let turnoverChart = null
let userChart = null
let ordersChart = null
let top10Chart = null

const loadData = () => {
  if (!dateRange.value || dateRange.value.length !== 2) return
  
  const [begin, end] = dateRange.value
  
  switch (activeTab.value) {
    case 'turnover':
      loadTurnover(begin, end)
      break
    case 'user':
      loadUser(begin, end)
      break
    case 'orders':
      loadOrders(begin, end)
      break
    case 'top10':
      loadTop10(begin, end)
      break
  }
}

const loadTurnover = async (begin, end) => {
  try {
    const res = await reportApi.turnover(begin, end)
    const data = res.data
    
    if (!turnoverChart) {
      turnoverChart = echarts.init(turnoverChartRef.value)
    }
    
    const option = {
      title: { text: '营业额趋势' },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: data.dateList || []
      },
      yAxis: {
        type: 'value',
        axisLabel: { formatter: '¥{value}' }
      },
      series: [
        {
          name: '营业额',
          type: 'line',
          data: data.turnoverList || [],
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
    turnoverChart.setOption(option)
  } catch (error) {
    console.error(error)
  }
}

const loadUser = async (begin, end) => {
  try {
    const res = await reportApi.user(begin, end)
    const data = res.data
    
    if (!userChart) {
      userChart = echarts.init(userChartRef.value)
    }
    
    const option = {
      title: { text: '用户增长趋势' },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: data.dateList || []
      },
      yAxis: { type: 'value' },
      series: [
        {
          name: '新增用户',
          type: 'line',
          data: data.newUsers || [],
          smooth: true,
          itemStyle: { color: '#67C23A' }
        }
      ]
    }
    userChart.setOption(option)
  } catch (error) {
    console.error(error)
  }
}

const loadOrders = async (begin, end) => {
  try {
    const res = await reportApi.orders(begin, end)
    const data = res.data
    
    if (!ordersChart) {
      ordersChart = echarts.init(ordersChartRef.value)
    }
    
    const option = {
      title: { text: '订单统计' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['总订单数', '有效订单数'] },
      xAxis: {
        type: 'category',
        data: data.dateList || []
      },
      yAxis: { type: 'value' },
      series: [
        {
          name: '总订单数',
          type: 'line',
          data: data.totalOrderCount || [],
          smooth: true,
          itemStyle: { color: '#409EFF' }
        },
        {
          name: '有效订单数',
          type: 'line',
          data: data.validOrderCount || [],
          smooth: true,
          itemStyle: { color: '#67C23A' }
        }
      ]
    }
    ordersChart.setOption(option)
  } catch (error) {
    console.error(error)
  }
}

const loadTop10 = async (begin, end) => {
  try {
    const res = await reportApi.top10(begin, end)
    const data = res.data
    
    if (!top10Chart) {
      top10Chart = echarts.init(top10ChartRef.value)
    }
    
    const option = {
      title: { text: '销量排名 TOP10' },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'value' },
      yAxis: {
        type: 'category',
        data: data.nameList || []
      },
      series: [
        {
          name: '销量',
          type: 'bar',
          data: data.numberList || [],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#E6A23C' },
              { offset: 1, color: '#F5DAB1' }
            ])
          }
        }
      ]
    }
    top10Chart.setOption(option)
  } catch (error) {
    console.error(error)
  }
}

const handleTabChange = () => {
  loadData()
}

onMounted(() => {
  loadData()
  
  window.addEventListener('resize', () => {
    turnoverChart?.resize()
    userChart?.resize()
    ordersChart?.resize()
    top10Chart?.resize()
  })
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
