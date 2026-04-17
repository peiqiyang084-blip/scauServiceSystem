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
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>

        <el-form-item label="身份证号" prop="idCard">
          <el-input v-model="form.idCard" placeholder="请输入身份证号" />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>

        <el-form-item label="照片" prop="photoFile">
          <el-upload
            class="upload-demo"
            action=""
            list-type="picture-card"
            :file-list="fileList"
            :before-upload="handleBeforeUpload"
            :on-remove="handleRemove"
            :on-preview="handlePreview"
            accept="image/*"
            :auto-upload="false"
          >
            <div>
              <el-icon><Plus /></el-icon>
              <div style="margin-top: 8px;">上传照片</div>
            </div>
          </el-upload>
          <div v-if="previewUrl" class="upload-note">已上传照片，可点击预览</div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit">保存</el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { runnerApi } from '@/api/runner'

const router = useRouter()
const formRef = ref(null)
const fileList = ref([])
const previewUrl = ref('')

const form = reactive({
  number: '',
  name: '',
  idCard: '',
  phone: '',
  photoFile: null
})

const rules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入身份证号', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  photoFile: [
    { validator: (_, value, callback) => {
      if (!value) {
        callback(new Error('请上传照片'))
      } else {
        callback()
      }
    }, trigger: 'change' }
  ]
}

const loadNextNumber = async () => {
  const currentYear = new Date().getFullYear()
  try {
    const res = await runnerApi.getNextNumber(currentYear)
    form.number = res.data.number || `${currentYear}0001`
  } catch (error) {
    console.error('生成编号失败:', error)
    form.number = `${currentYear}0001`
  }
}

const handleBeforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB')
    return false
  }

  form.photoFile = file
  previewUrl.value = URL.createObjectURL(file)
  fileList.value = [file]
  return false
}

const handleRemove = () => {
  form.photoFile = null
  previewUrl.value = ''
  fileList.value = []
}

const handlePreview = () => {
  if (previewUrl.value) {
    window.open(previewUrl.value)
  }
}

const handleSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) {
      return
    }

    const formData = new FormData()
    formData.append('number', form.number)
    formData.append('name', form.name)
    formData.append('idCard', form.idCard)
    formData.append('phone', form.phone)
    formData.append('photo', form.photoFile)

    try {
      await runnerApi.create(formData)
      ElMessage.success('添加成功')
      router.push('/admin/runner')
    } catch (error) {
      console.error('添加跑腿员失败:', error)
    }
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
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.add-form {
  max-width: 520px;
}

.upload-note {
  margin-top: 8px;
  color: #909399;
}
</style>