<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>添加跑腿员</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="add-form"
      >
        <el-form-item label="编号">
          <el-input v-model="form.number" disabled />
        </el-form-item>

        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" clearable />
        </el-form-item>

        <el-form-item label="身份证号" prop="idCard">
          <el-input 
            v-model="form.idCard" 
            placeholder="请输入身份证号" 
            clearable
            maxlength="18"
          />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input 
            v-model="form.phone" 
            placeholder="请输入手机号" 
            clearable
            maxlength="11"
          />
        </el-form-item>

        <el-form-item label="学生证照片" prop="photoFile">
          <el-upload
            ref="uploadRef"
            class="upload-demo"
            action=""
            list-type="picture-card"
            :file-list="fileList"
            :before-upload="handleBeforeUpload"
            :on-change="handleChange"
            :on-remove="handleRemove"
            :on-preview="handlePreview"
            :limit="1"
            :on-exceed="handleExceed"
            accept="image/jpeg,image/jpg,image/png,image/gif"
            :auto-upload="false"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">
            只能上传1张图片，支持 JPG/PNG/GIF 格式，大小不超过 5MB
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ submitting ? '保存中...' : '保存' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { runnerApi } from '@/api/runner'

const router = useRouter()
const formRef = ref(null)
const uploadRef = ref(null)
const submitting = ref(false)
const fileList = ref([])

const form = reactive({
  number: '',
  name: '',
  idCard: '',
  phone: '',
  photoFile: null
})

const rules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/, message: '身份证号格式不正确', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  photoFile: [
    { 
      validator: (rule, value, callback) => {
        console.log('验证器被调用，form.photoFile:', form.photoFile)
        if (!form.photoFile) {
          callback(new Error('请上传学生证照片'))
        } else {
          callback()
        }
      }, 
      trigger: 'change' 
    }
  ]
}

const loadNextNumber = async () => {
  const currentYear = new Date().getFullYear()
  try {
    const res = await runnerApi.getNextNumber(currentYear)
    form.number = res.data.number || `${currentYear}0001`
  } catch (error) {
    console.error('生成编号失败:', error)
    ElMessage.warning('生成编号失败，使用默认编号')
    form.number = `${currentYear}0001`
  }
}

const handleBeforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('只能上传图片文件（JPG/PNG/GIF）')
    return false
  }
  
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB')
    return false
  }

  return true
}

const handleChange = (file, uploadFiles) => {
  console.log('handleChange 被调用')
  console.log('file:', file)
  console.log('uploadFiles:', uploadFiles)
  
  form.photoFile = file.raw
  fileList.value = uploadFiles
  
  console.log('设置后 form.photoFile:', form.photoFile)
  
  ElMessage.success('图片选择成功')
  
  nextTick(() => {
    formRef.value?.clearValidate('photoFile')
    formRef.value?.validateField('photoFile', (errors) => {
      if (errors) {
        console.log('字段验证错误:', errors)
      } else {
        console.log('✅ 照片字段验证通过')
      }
    })
  })
}

const handleRemove = () => {
  console.log('handleRemove 被调用')
  form.photoFile = null
  fileList.value = []
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
  formRef.value?.clearValidate('photoFile')
}

const handlePreview = (file) => {
  if (file.url) {
    window.open(file.url)
  }
}

const handleExceed = () => {
  ElMessage.warning('只能上传1张图片，请先删除已选择的图片')
}

const handleSubmit = () => {
  console.log('========== 开始提交 ==========')
  console.log('form.photoFile:', form.photoFile)
  console.log('fileList:', fileList.value)
  console.log('form 完整数据:', form)
  
  formRef.value.validate((valid, fields) => {
    console.log('表单验证结果 - valid:', valid)
    if (fields) {
      console.log('验证失败的字段:', fields)
    }
    
    if (!valid) {
      ElMessage.warning('请填写完整并正确的信息')
      return
    }

    if (!form.photoFile) {
      ElMessage.error('请上传学生证照片')
      return
    }

    submitting.value = true
    
    const formData = new FormData()
    formData.append('number', form.number)
    formData.append('name', form.name)
    formData.append('idCard', form.idCard)
    formData.append('phone', form.phone)
    formData.append('photo', form.photoFile)

    console.log('FormData 内容:')
    for (let pair of formData.entries()) {
      console.log('  ', pair[0] + ':', pair[1])
    }

    runnerApi.create(formData)
      .then(() => {
        ElMessage.success('添加成功')
        router.push('/admin/runner')
      })
      .catch((error) => {
        console.error('添加跑腿员失败:', error)
      })
      .finally(() => {
        submitting.value = false
      })
  })
}

const handleCancel = () => {
  router.push('/admin/runner')
}

onMounted(() => {
  loadNextNumber()
})
</script>

<style scoped>
.page-container {
  height: 100%;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
}

.add-form {
  max-width: 600px;
  margin: 0 auto;
}

.upload-demo {
  width: 100%;
}

.upload-tip {
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
  line-height: 1.5;
}

:deep(.el-upload--picture-card) {
  width: 120px;
  height: 120px;
  line-height: 120px;
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 120px;
  height: 120px;
}

:deep(.el-upload--picture-card .el-icon) {
  font-size: 28px;
}
</style>
