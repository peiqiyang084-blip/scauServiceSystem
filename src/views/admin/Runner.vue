<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>跑腿员管理</span>
          <div class="header-actions">
            <el-button type="primary" @click="goAddRunner">
              <el-icon><Plus /></el-icon>
              添加跑腿员
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选区 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="姓名">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select
            v-model="searchForm.auditStatus"
            placeholder="请选择审核状态"
            clearable
            style="width: 150px"
          >
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已拒绝" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格区 -->
      <el-table
        :data="runnerList"
        v-loading="loading"
        style="width: 100%"
        :height="tableHeight"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="number" label="编号" width="140" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="orderCount" label="累计订单数" width="100" />
        <el-table-column label="审核状态" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.auditStatus === 0 ? 'warning' : scope.row.auditStatus === 1 ? 'success' : 'danger'"
            >
              {{ scope.row.auditStatus === 0 ? '待审核' : scope.row.auditStatus === 1 ? '已通过' : '已拒绝' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="接单状态" width="100">
          <template #default="scope">
            <el-switch
              v-model="scope.row.isAvailable"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div v-if="scope.row.auditStatus === 0" style="display: flex; gap: 8px;">
                <el-button
                  size="small"
                  type="success"
                  @click="handleAudit(scope.row, 1)"
                >
                  通过
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  @click="handleAudit(scope.row, 2)"
                >
                  拒绝
                </el-button>
              </div>
              <div style="display: flex; gap: 8px;">
                <el-button size="small" type="primary" @click="handleDetail(scope.row)">
                  详情
                </el-button>
                <el-button
                  size="small"
                  :type="scope.row.status === 1 ? 'warning' : 'success'"
                  @click="handleToggleStatus(scope.row)"
                >
                  {{ scope.row.status === 1 ? '禁用' : '启用' }}
                </el-button>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页区 -->
      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />

      <!-- 审核对话框 -->
      <el-dialog
        v-model="auditDialogVisible"
        title="审核跑腿员"
        width="500px"
      >
        <el-form :model="auditForm" label-width="100px">
          <el-form-item label="姓名">
            <el-input v-model="auditForm.name" disabled />
          </el-form-item>
          <el-form-item label="编号">
            <el-input v-model="auditForm.number" disabled />
          </el-form-item>
          <el-form-item label="学生证照片">
            <el-image
              :src="auditForm.studentCardUrl"
              :preview-src-list="[auditForm.studentCardUrl]"
              style="max-width: 300px"
            />
          </el-form-item>
          <el-form-item label="审核结果">
            <el-radio-group v-model="auditForm.auditStatus">
              <el-radio :label="1">通过</el-radio>
              <el-radio :label="2">拒绝</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="审核备注">
            <el-input
              v-model="auditForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入审核备注"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="auditDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAudit">确定</el-button>
        </template>
      </el-dialog>

      <!-- 详情对话框 -->
      <el-dialog
        v-model="detailDialogVisible"
        title="跑腿员详情"
        width="600px"
      >
        <el-descriptions :column="2" border>
          <el-descriptions-item label="姓名">{{ detailForm.name }}</el-descriptions-item>
          <el-descriptions-item label="编号">{{ detailForm.number }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ detailForm.phone }}</el-descriptions-item>
          <el-descriptions-item label="身份证号">{{ detailForm.idCard }}</el-descriptions-item>
          <el-descriptions-item label="累计订单">{{ detailForm.orderCount }}</el-descriptions-item>
          <el-descriptions-item label="评分">
            <el-rate v-model="detailForm.rating" disabled />
          </el-descriptions-item>
          <el-descriptions-item label="余额">{{ detailForm.balance }}</el-descriptions-item>
          <el-descriptions-item label="注册时间">{{ detailForm.createTime }}</el-descriptions-item>
        </el-descriptions>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { runnerApi } from '@/api/runner'

const router = useRouter()
const loading = ref(false)
const runnerList = ref([])
const searchForm = reactive({
  name: '',
  auditStatus: null
})
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})
const auditDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const auditForm = reactive({
  id: null,
  name: '',
  number: '',
  studentCardUrl: '',
  auditStatus: 1,
  remark: ''
})
const detailForm = reactive({
  name: '',
  number: '',
  phone: '',
  idCard: '',
  orderCount: 0,
  rating: 0,
  balance: 0,
  createTime: ''
})

const tableHeight = computed(() => {
  return window.innerHeight - 300
})

const loadRunners = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.currentPage,
      pageSize: pagination.pageSize
    }
    const res = await runnerApi.getList(params)
    console.log('API Response:', res.data)
    runnerList.value = res.data.records || []
    pagination.total = res.data.total || 0
  } catch (error) {
    console.error('Load runners error:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.currentPage = 1
  loadRunners()
}

const handleReset = () => {
  Object.assign(searchForm, {
    name: '',
    auditStatus: null
  })
  pagination.currentPage = 1
  loadRunners()
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadRunners()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  loadRunners()
}

const handleAudit = (row, status) => {
  auditForm.id = row.id
  auditForm.name = row.name
  auditForm.number = row.number
  auditForm.studentCardUrl = row.studentCardUrl
  auditForm.auditStatus = status
  auditForm.remark = ''
  auditDialogVisible.value = true
}

const submitAudit = async () => {
  try {
    await runnerApi.audit(auditForm)
    ElMessage.success('审核成功')
    auditDialogVisible.value = false
    loadRunners()
  } catch (error) {
    console.error(error)
  }
}

const handleStatusChange = async (row) => {
  try {
    await runnerApi.updateStatus({ id: row.id, isAvailable: row.isAvailable })
    ElMessage.success('状态更新成功')
  } catch (error) {
    console.error(error)
    row.isAvailable = !row.isAvailable
  }
}

const goAddRunner = () => {
  router.push('/admin/runner/add')
}

const handleToggleStatus = async (row) => {
  const action = row.status === 1 ? '禁用' : '启用'
  try {
    await ElMessageBox.confirm(`确定要${action}该跑腿员吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await runnerApi.updateStatus({ id: row.id, status: row.status === 1 ? 0 : 1 })
    ElMessage.success(`${action}成功`)
    loadRunners()
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const handleDetail = async (row) => {
  try {
    const res = await runnerApi.getById(row.id)
    Object.assign(detailForm, res.data)
    detailDialogVisible.value = true
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadRunners()
})
</script>

<style scoped>
.page-container {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
