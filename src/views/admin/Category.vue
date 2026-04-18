<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="服务类型名称">
          <el-input v-model="searchForm.name" placeholder="请输入服务类型名称" clearable />
        </el-form-item>
        <el-form-item label="服务类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="快递代取" :value="1" />
            <el-option label="外卖代取" :value="2" />
            <el-option label="校园超市代购" :value="3" />
            <el-option label="小吃街代购" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <div class="table-toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增服务类型
      </el-button>
    </div>
    
    <el-table :data="tableData" border stripe v-loading="loading" :default-sort="{prop: 'sort', order: 'ascending'}">
      <el-table-column prop="name" label="服务类型名称" />
      <el-table-column label="服务类型">
        <template #default="{ row }">
          <el-tag v-if="row.type === 1" type="primary">快递代取</el-tag>
          <el-tag v-else-if="row.type === 2" type="success">外卖代取</el-tag>
          <el-tag v-else-if="row.type === 3" type="warning">校园超市代购</el-tag>
          <el-tag v-else-if="row.type === 4" type="danger">小吃街代购</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="sort" label="排序" width="100" sortable />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="updateTime" label="更新时间" width="180" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button 
            link 
            :type="row.status === 1 ? 'warning' : 'success'"
            @click="handleToggleStatus(row)"
          >
            {{ row.status === 1 ? '禁用' : '启用' }}
          </el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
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
    
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      @close="handleDialogClose"
    >
      <el-form :model="formData" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="服务类型名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入服务类型名称" />
        </el-form-item>
        <el-form-item label="服务类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择类型" style="width: 100%">
            <el-option label="快递代取" :value="1" />
            <el-option label="外卖代取" :value="2" />
            <el-option label="校园超市代购" :value="3" />
            <el-option label="小吃街代购" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="formData.sort" :min="0" :max="999" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { categoryApi } from '@/api/category'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('新增服务类型')
const formRef = ref(null)

const searchForm = reactive({
  name: '',
  type: null,
  page: 1,
  pageSize: 10
})

const formData = reactive({
  id: null,
  name: '',
  type: null,
  sort: 0,
  status: 1
})

const rules = {
  name: [{ required: true, message: '请输入服务类型名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择服务类型', trigger: 'change' }]
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await categoryApi.page(searchForm)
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
  searchForm.name = ''
  searchForm.type = null
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增服务类型'
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑服务类型'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleToggleStatus = async (row) => {
  const newStatus = row.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm('确定要更改状态吗？', '提示', { type: 'warning' })
    await categoryApi.enableStatus(row.id, newStatus)
    ElMessage.success('操作成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该服务类型吗？', '提示', { type: 'warning' })
    await categoryApi.delete(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (formData.id) {
          await categoryApi.update(formData)
          ElMessage.success('编辑成功')
        } else {
          await categoryApi.add(formData)
          ElMessage.success('新增成功')
        }
        dialogVisible.value = false
        loadData()
      } catch (error) {
        console.error(error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}

const handleDialogClose = () => {
  formData.id = null
  formData.name = ''
  formData.type = null
  formData.sort = 0
  formData.status = 1
  formRef.value?.clearValidate()
}

onMounted(() => {
  loadData()
})
</script>
