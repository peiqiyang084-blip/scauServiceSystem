<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="订单号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="服务类型">
          <el-select v-model="searchForm.categoryId" placeholder="请选择类型" clearable>
            <el-option 
              v-for="item in categoryList" 
              :key="item.id" 
              :label="item.name" 
              :value="item.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待接单" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已完成" :value="2" />
            <el-option label="已取消" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <el-table :data="tableData" border stripe v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="orderNo" label="订单号" width="150" />
      <el-table-column label="服务类型" width="140">
        <template #default="{ row }">
          <el-tag v-if="row.categoryId === 1" type="primary">快递代取</el-tag>
          <el-tag v-else-if="row.categoryId === 2" type="success">外卖代取</el-tag>
          <el-tag v-else-if="row.categoryId === 3" type="warning">校园超市代购</el-tag>
          <el-tag v-else-if="row.categoryId === 4" type="danger">小吃街代购</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="contactName" label="联系人" width="100" />
      <el-table-column prop="phone" label="联系电话" width="130" />
      <el-table-column prop="dormitoryAddress" label="宿舍地址" show-overflow-tooltip />
      <el-table-column prop="serviceFee" label="服务费" width="100">
        <template #default="{ row }">
          ¥{{ row.serviceFee }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">待接单</el-tag>
          <el-tag v-else-if="row.status === 1" type="primary">进行中</el-tag>
          <el-tag v-else-if="row.status === 2" type="success">已完成</el-tag>
          <el-tag v-else-if="row.status === 3" type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="pickupLocation" label="取货地点" show-overflow-tooltip />
      <el-table-column prop="runnerId" label="跑腿员ID" width="100" />
      <el-table-column prop="completeTime" label="完成时间" width="180" />
      <el-table-column label="操作" fixed="right" width="220">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
          <el-button 
            v-if="row.status === 0" 
            link 
            type="success" 
            @click="handleAccept(row)"
          >
            接单
          </el-button>
          <el-button 
            v-if="row.status === 1" 
            link 
            type="success" 
            @click="handleComplete(row)"
          >
            完成
          </el-button>
          <el-button 
            v-if="row.status === 0 || row.status === 1" 
            link 
            type="danger" 
            @click="handleCancel(row)"
          >
            取消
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
    <el-dialog v-model="detailVisible" title="服务订单详情" width="700px">
      <el-descriptions :column="2" border v-if="orderDetail">
        <el-descriptions-item label="订单号">{{ orderDetail.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="服务类型">
          <el-tag v-if="orderDetail.categoryId === 1" type="primary">快递代取</el-tag>
          <el-tag v-else-if="orderDetail.categoryId === 2" type="success">外卖代取</el-tag>
          <el-tag v-else-if="orderDetail.categoryId === 3" type="warning">校园超市代购</el-tag>
          <el-tag v-else-if="orderDetail.categoryId === 4" type="danger">小吃街代购</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ orderDetail.contactName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ orderDetail.phone }}</el-descriptions-item>
        <el-descriptions-item label="宿舍地址" :span="2">{{ orderDetail.dormitoryAddress }}</el-descriptions-item>
        <el-descriptions-item label="取货地点" :span="2">{{ orderDetail.pickupLocation }}</el-descriptions-item>
        <el-descriptions-item label="服务费">¥{{ orderDetail.serviceFee }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="orderDetail.status === 0" type="info">待接单</el-tag>
          <el-tag v-else-if="orderDetail.status === 1" type="primary">进行中</el-tag>
          <el-tag v-else-if="orderDetail.status === 2" type="success">已完成</el-tag>
          <el-tag v-else-if="orderDetail.status === 3" type="danger">已取消</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ orderDetail.remark || '无' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ orderDetail.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
    
    <!-- 取消订单对话框 -->
    <el-dialog v-model="cancelVisible" title="取消订单" width="500px">
      <el-form :model="cancelForm" label-width="100px">
        <el-form-item label="取消原因">
          <el-input v-model="cancelForm.cancelReason" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancelVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCancel">确定</el-button>
      </template>
    </el-dialog>
    
    <!-- 接单对话框 -->
    <el-dialog v-model="acceptVisible" title="选择跑腿员" width="500px">
      <el-form :model="acceptForm" label-width="100px">
        <el-form-item label="选择跑腿员">
          <el-select v-model="acceptForm.runnerId" placeholder="请选择跑腿员" style="width: 100%">
            <el-option 
              v-for="runner in availableRunners" 
              :key="runner.id" 
              :label="`${runner.name} (${runner.studentNo})`" 
              :value="runner.id" 
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="acceptVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAccept">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { serviceOrderApi } from '@/api/serviceOrder'
import { categoryApi } from '@/api/category'
import { runnerApi } from '@/api/runner'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const detailVisible = ref(false)
const cancelVisible = ref(false)
const acceptVisible = ref(false)
const orderDetail = ref(null)
const currentOrderId = ref(null)
const categoryList = ref([])
const availableRunners = ref([])

const searchForm = reactive({
  orderNo: '',
  categoryId: null,
  status: null,
  page: 1,
  pageSize: 10
})

const cancelForm = reactive({
  cancelReason: ''
})

const acceptForm = reactive({
  runnerId: null
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await serviceOrderApi.page(searchForm)
    tableData.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const loadCategories = async () => {
  try {
    const res = await categoryApi.list({})
    categoryList.value = res.data
  } catch (error) {
    console.error(error)
  }
}

const handleSearch = () => {
  searchForm.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.categoryId = null
  searchForm.status = null
  handleSearch()
}

const handleViewDetail = async (row) => {
  try {
    const res = await serviceOrderApi.getById(row.id)
    orderDetail.value = res.data
    detailVisible.value = true
  } catch (error) {
    console.error(error)
  }
}

const handleAccept = async (row) => {
  currentOrderId.value = row.id
  acceptForm.runnerId = null
  try {
    const res = await runnerApi.getAvailableRunners()
    availableRunners.value = res.data
    acceptVisible.value = true
  } catch (error) {
    console.error(error)
    ElMessage.error('获取跑腿员列表失败')
  }
}

const submitAccept = async () => {
  if (!acceptForm.runnerId) {
    ElMessage.warning('请选择跑腿员')
    return
  }
  
  try {
    await serviceOrderApi.confirm(currentOrderId.value, acceptForm.runnerId)
    ElMessage.success('接单成功')
    acceptVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const handleComplete = async (row) => {
  try {
    await ElMessageBox.confirm('确认订单已完成吗？', '提示', { type: 'warning' })
    await serviceOrderApi.complete(row.id)
    ElMessage.success('订单已完成')
    loadData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleCancel = (row) => {
  currentOrderId.value = row.id
  cancelForm.cancelReason = ''
  cancelVisible.value = true
}

const submitCancel = async () => {
  if (!cancelForm.cancelReason) {
    ElMessage.warning('请输入取消原因')
    return
  }
  
  try {
    await serviceOrderApi.cancel({ id: currentOrderId.value, cancelReason: cancelForm.cancelReason })
    ElMessage.success('取消成功')
    cancelVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadData()
  loadCategories()
})
</script>
