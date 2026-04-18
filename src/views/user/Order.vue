<template>
  <div class="order-container">
    <el-card>
      <template #header>
        <div class="order-header">
          <h3>服务下单</h3>
          <el-button @click="$router.back()">返回</el-button>
        </div>
      </template>
      
      <el-form :model="orderForm" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="服务类型">
          <el-input v-model="categoryName" disabled />
        </el-form-item>
        
        <el-form-item 
          v-if="orderForm.categoryId === 2" 
          label="订单号" 
          prop="orderNo"
        >
          <el-input v-model="orderForm.orderNo" placeholder="请输入外卖订单号" />
        </el-form-item>
        
        <el-form-item label="服务费用" prop="serviceFee">
          <el-input-number 
            v-model="orderForm.serviceFee" 
            :min="0" 
            :precision="2"
            controls-position="right"
          />
          <span class="unit">元</span>
        </el-form-item>
        
        <el-form-item label="联系人姓名" prop="contactName">
          <el-input v-model="orderForm.contactName" placeholder="请输入联系人姓名" />
        </el-form-item>
        
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="orderForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        
        <el-form-item label="宿舍地址" prop="dormitoryAddress">
          <el-input 
            v-model="orderForm.dormitoryAddress" 
            type="textarea" 
            :rows="2"
            placeholder="请输入详细宿舍地址"
          />
        </el-form-item>
        
        <el-form-item label="取货地点" prop="pickupLocation">
          <el-input 
            v-model="orderForm.pickupLocation" 
            type="textarea" 
            :rows="2"
            placeholder="请输入取货地点"
          />
        </el-form-item>
        
        <el-form-item label="服务描述">
          <el-input 
            v-model="orderForm.serviceDescription" 
            type="textarea" 
            :rows="3"
            placeholder="请描述具体服务需求（选填）"
          />
        </el-form-item>
        
        <el-form-item label="备注信息">
          <el-input 
            v-model="orderForm.remark" 
            type="textarea" 
            :rows="2"
            placeholder="其他备注信息（选填）"
          />
        </el-form-item>
        
        <el-form-item label="服务图片">
          <el-upload
            ref="uploadRef"
            :file-list="fileList"
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :before-upload="beforeUpload"
            :limit="1"
            accept=".jpg,.jpeg,.png"
            list-type="picture-card"
            action=""
            :auto-upload="false"
          >
            <el-icon><Plus /></el-icon>
            <div class="upload-text">上传图片</div>
          </el-upload>
          <div class="upload-tip">最多上传1张图片，格式为jpg、png、jpeg，大小不超过2MB</div>
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            :loading="submitting" 
            @click="handleSubmit"
            style="width: 200px"
          >
            提交订单
          </el-button>
          <el-button @click="handleReset" style="margin-left: 20px">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { serviceOrderApi } from '@/api/serviceOrder'
import { categoryApi } from '@/api/category'
import { commonApi } from '@/api/common'

const route = useRoute()
const router = useRouter()
const formRef = ref()
const uploadRef = ref()
const submitting = ref(false)
const categoryName = ref('')
const fileList = ref([])

const orderForm = reactive({
  categoryId: null,
  orderNo: '',
  serviceFee: 0,
  contactName: '',
  phone: '',
  dormitoryAddress: '',
  pickupLocation: '',
  serviceDescription: '',
  remark: '',
  serviceImage: ''
})

const rules = {
  orderNo: [
    { required: true, message: '请输入订单号', trigger: 'blur' }
  ],
  serviceFee: [
    { required: true, message: '请输入服务费用', trigger: 'blur' },
    { type: 'number', min: 0, message: '费用不能小于0', trigger: 'blur' }
  ],
  contactName: [
    { required: true, message: '请输入联系人姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  dormitoryAddress: [
    { required: true, message: '请输入宿舍地址', trigger: 'blur' }
  ],
  pickupLocation: [
    { required: true, message: '请输入取货地点', trigger: 'blur' }
  ]
}

const loadCategory = async () => {
  try {
    const categoryId = parseInt(route.params.categoryId)
    orderForm.categoryId = categoryId
    
    // 获取分类信息
    const res = await categoryApi.userList()
    const category = res.data.find(c => c.id === categoryId)
    if (category) {
      categoryName.value = category.name
    }
  } catch (error) {
    console.error(error)
  }
}

const handleFileChange = (file, fileList_) => {
  fileList.value = fileList_
}

const handleFileRemove = (file, fileList_) => {
  fileList.value = fileList_
}

const beforeUpload = (file) => {
  const isValidType = ['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)
  const isValidSize = file.size / 1024 / 1024 < 2
  
  if (!isValidType) {
    ElMessage.error('只支持jpg、png、jpeg格式的图片')
    return false
  }
  
  if (!isValidSize) {
    ElMessage.error('图片大小不能超过2MB')
    return false
  }
  
  return false // 阻止自动上传
}

const handleSubmit = async () => {
  // 动态验证订单号
  if (orderForm.categoryId === 2) {
    rules.orderNo[0].required = true
  } else {
    rules.orderNo[0].required = false
  }
  
  await formRef.value.validate()
  
  submitting.value = true
  try {
    // 上传图片
    if (fileList.value.length > 0) {
      const formData = new FormData()
      formData.append('file', fileList.value[0].raw)
      const uploadRes = await commonApi.upload(formData)
      orderForm.serviceImage = uploadRes.data
    }
    
    await serviceOrderApi.userAdd(orderForm)
    ElMessage.success('订单提交成功')
    router.push('/user/orders')
  } catch (error) {
    console.error(error)
  } finally {
    submitting.value = false
  }
}

const handleReset = () => {
  formRef.value.resetFields()
  fileList.value = []
}

onMounted(() => {
  loadCategory()
})
</script>

<style scoped>
.order-container {
  max-width: 800px;
  margin: 0 auto;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.upload-text {
  font-size: 12px;
  color: #666;
}

.upload-tip {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}

.unit {
  margin-left: 10px;
  color: #666;
}
</style>