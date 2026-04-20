<template>
  <div class="runner-performance-container">
    <el-card>
      <template #header>
        <div class="header-actions">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px; margin-right: 10px"
          />
          <el-button type="primary" @click="fetchData">查询</el-button>
          <el-button type="success" @click="handleExport">导出Excel</el-button>
        </div>
      </template>

      <el-table 
        :data="runnerList" 
        stripe 
        border
        v-loading="loading"
        :default-sort="{ prop: 'totalIncome', order: 'descending' }"
      >
        <el-table-column type="index" label="排名" width="80" />
        <el-table-column prop="runnerName" label="跑腿员姓名" width="120" />
        <el-table-column prop="studentNo" label="学号" width="120" />
        <el-table-column prop="totalOrders" label="总接单数" width="100" sortable />
        <el-table-column prop="completedOrders" label="完成订单数" width="100" />
        <el-table-column prop="completionRate" label="完成率" width="100">
          <template #default="{ row }">
            {{ (row.completionRate * 100).toFixed(1) }}%
          </template>
        </el-table-column>
        <el-table-column prop="totalIncome" label="总收入" width="120" sortable>
          <template #default="{ row }">
            ¥{{ row.totalIncome.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="averageRating" label="平均评分" width="150">
          <template #default="{ row }">
            <el-rate 
              v-model="row.averageRating" 
              disabled 
              show-score 
              text-color="#ff9900"
              score-template="{value}"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import { getRunnerPerformance, exportBusinessData } from '@/api/report'

const dateRange = ref([
  dayjs().startOf('month').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD')
])

const runnerList = ref([])
const loading = ref(false)

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getRunnerPerformance({
      begin: dateRange.value[0],
      end: dateRange.value[1]
    })
    runnerList.value = res.data || []
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleExport = async () => {
  try {
    // 复用通用的导出接口，或者如果有专门的跑腿员导出接口则调用那个
    // 这里假设 /admin/report/export 支持通过参数区分，或者后端统一处理
    // 如果后端有专门针对跑腿员的导出接口，请替换 URL
    const res = await exportBusinessData({
      begin: dateRange.value[0],
      end: dateRange.value[1],
      type: 'runner' // 假设后端支持此参数区分导出类型，否则可能需要单独接口
    })
    
    const blob = new Blob([res], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `跑腿员业绩_${dayjs().format('YYYY-MM-DD')}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.runner-performance-container {
  padding: 20px;
}
.header-actions {
  display: flex;
  align-items: center;
}
</style>