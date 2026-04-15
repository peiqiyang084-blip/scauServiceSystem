<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="订单号">
          <el-input v-model="searchForm.number" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="searchForm.phone" placeholder="请输入手机号" clearable />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待付款" :value="1" />
            <el-option label="待接单" :value="2" />
            <el-option label="已接单" :value="3" />
            <el-option label="派送中" :value="4" />
            <el-option label="已完成" :value="5" />
            <el-option label="已取消" :value="6" />
          </el-select>
        </el-form-item>
        <el-form-item label="下单时间">
          <el-date-picker
            v-model="dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <el-table :data="tableData" border stripe v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="number" label="订单号" width="180" />
      <el-table-column label="订单状态" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 1" type="info">待付款</el-tag>
          <el-tag v-else-if="row.status === 2" type="warning">待接单</el-tag>
          <el-tag v-else-if="row.status === 3">已接单</el-tag>
          <el-tag v-else-if="row.status === 4" type="primary">派送中</el-tag>
          <el-tag v-else-if="row.status === 5" type="success">已完成</el-tag>
          <el-tag v-else-if="row.status === 6" type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="userName" label="用户名" width="120" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="address" label="地址" show-overflow-tooltip />
      <el-table-column prop="amount" label="金额" width="100">
        <template #default="{ row }">
          ¥{{ row.amount }}
        </template>
      </el-table-column>
      <el-table-column prop="orderTime" label="下单时间" width="180" />
      <el-table-column label="操作" fixed="right" width="250">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
          <el-button 
            v-if="row.status === 2" 
            link 
            type="success" 
            @click="handleConfirm(row)"
          >
            接单
          </el-button>
          <el-button 
            v-if="row.status === 2" 
            link 
            type="danger" 
            @click="handleReject(row)"
          >
            拒单
          </el-button>
          <el-button 
            v-if="row.status === 3" 
            link 
            type="primary" 
            @click="handleDelivery(row)"
          >
            派送
          </el-button>
          <el-button 
            v-if="row.status === 4" 
            link 
            type="success" 
            @click="handleComplete(row)"
          >
            完成
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="searchForm.page"
        v-model:page-size="searchForm.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadData"
        @current-change="loadData"
      />
    </div>
    
    <!-- 订单详情对话框 -->
    <el-dialog v-model="detailVisible" title="订单详情" width="700px">
      <el-descriptions :column="2" border v-if="orderDetail">
        <el-descriptions-item label="订单号">{{ orderDetail.number }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag v-if="orderDetail.status === 1" type="info">待付款</el-tag>
          <el-tag v-else-if="orderDetail.status === 2" type="warning">待接单</el-tag>
          <el-tag v-else-if="orderDetail.status === 3">已接单</el-tag>
          <el-tag v-else-if="orderDetail.status === 4" type="primary">派送中</el-tag>
          <el-tag v-else-if="orderDetail.status === 5" type="success">已完成</el-tag>
          <el-tag v-else-if="orderDetail.status === 6" type="danger">已取消</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="用户名">{{ orderDetail.userName }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ orderDetail.phone }}</el-descriptions-item>
        <el-descriptions-item label="收货人">{{ orderDetail.consignee }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ orderDetail.address }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ orderDetail.orderTime }}</el-descriptions-item>
        <el-descriptions-item label="金额">¥{{ orderDetail.amount }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ orderDetail.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider>订单明细</el-divider>
      <el-table :data="orderDetail?.orderDetailList" border>
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="number" label="数量" width="80" />
        <el-table-column prop="amount" label="金额" width="100">
          <template #default="{ row }">
            ¥{{ row.amount }}
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
    
    <!-- 拒单对话框 -->
    <el-dialog v-model="rejectVisible" title="拒单" width="500px">
      <el-form :model="rejectForm" label-width="100px">
        <el-form-item label="拒单原因">
          <el-input v-model="rejectForm.rejectionReason" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReject">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { orderApi } from '@/api/order'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const detailVisible = ref(false)
const rejectVisible = ref(false)
const orderDetail = ref(null)
const currentOrderId = ref(null)

const dateRange = ref([])

const searchForm = reactive({
  number: '',
  phone: '',
  status: null,
  beginTime: '',
  endTime: '',
  page: 1,
  pageSize: 10
})

const rejectForm = reactive({
  rejectionReason: ''
})

const loadData = async () => {
  loading.value = true
  
  if (dateRange.value && dateRange.value.length === 2) {
    searchForm.beginTime = dateRange.value[0]
    searchForm.endTime = dateRange.value[1]
  } else {
    searchForm.beginTime = ''
    searchForm.endTime = ''
  }
  
  try {
    const res = await orderApi.page(searchForm)
    tableData.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.number = ''
  searchForm.phone = ''
  searchForm.status = null
  dateRange.value = []
  handleSearch()
}

const handleViewDetail = async (row) => {
  try {
    const res = await orderApi.getById(row.id)
    orderDetail.value = res.data
    detailVisible.value = true
  } catch (error) {
    console.error(error)
  }
}

const handleConfirm = async (row) => {
  try {
    await ElMessageBox.confirm('确定要接此单吗？', '提示', { type: 'warning' })
    await orderApi.confirm({ id: row.id, status: 3 })
    ElMessage.success('接单成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleReject = (row) => {
  currentOrderId.value = row.id
  rejectForm.rejectionReason = ''
  rejectVisible.value = true
}

const submitReject = async () => {
  if (!rejectForm.rejectionReason) {
    ElMessage.warning('请输入拒单原因')
    return
  }
  
  try {
    await orderApi.reject({ id: currentOrderId.value, rejectionReason: rejectForm.rejectionReason })
    ElMessage.success('拒单成功')
    rejectVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const handleDelivery = async (row) => {
  try {
    await ElMessageBox.confirm('确认开始派送吗？', '提示', { type: 'warning' })
    await orderApi.delivery(row.id)
    ElMessage.success('已开始派送')
    loadData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleComplete = async (row) => {
  try {
    await ElMessageBox.confirm('确认订单已完成吗？', '提示', { type: 'warning' })
    await orderApi.complete(row.id)
    ElMessage.success('订单已完成')
    loadData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

onMounted(() => {
  loadData()
})
</script>
