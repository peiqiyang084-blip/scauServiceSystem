<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <span>店铺管理</span>
      </template>
      
      <el-form label-width="120px">
        <el-form-item label="店铺名称">
          <el-input v-model="shopInfo.name" disabled />
        </el-form-item>
        
        <el-form-item label="店铺地址">
          <el-input v-model="shopInfo.address" disabled />
        </el-form-item>
        
        <el-form-item label="营业时间">
          <el-input
            v-model="businessHoursStr"
            placeholder="例如：09:00-21:00"
            @blur="handleBusinessHoursChange"
          />
        </el-form-item>
        
        <el-form-item label="营业状态">
          <el-switch
            v-model="shopStatus"
            :active-value="1"
            :inactive-value="0"
            active-text="营业中"
            inactive-text="休息中"
            @change="handleStatusChange"
          />
        </el-form-item>
      </el-form>
      
      <el-alert
        :title="shopStatus === 1 ? '店铺正在营业' : '店铺已打烊'"
        :type="shopStatus === 1 ? 'success' : 'warning'"
        show-icon
        :closable="false"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { shopApi } from '@/api/shop'

const shopStatus = ref(0)
const shopInfo = ref({
  name: '',
  address: '',
  businessHours: ''
})

const businessHoursStr = computed({
  get: () => shopInfo.value.businessHours,
  set: (value) => {
    shopInfo.value.businessHours = value
  }
})

const loadShopInfo = async () => {
  try {
    const res = await shopApi.getInfo()
    shopInfo.value = res.data
    shopStatus.value = res.data.status
  } catch (error) {
    console.error(error)
    // 默认值
    shopInfo.value = {
      name: '花农跑腿帮',
      address: '广东省广州市天河区五山路 483 号',
      businessHours: '08:00-22:00',
      status: 1
    }
    shopStatus.value = 1
  }
}

const handleStatusChange = async (value) => {
  try {
    await shopApi.setStatus(value)
    ElMessage.success(value === 1 ? '已开启营业' : '已打烊休息')
  } catch (error) {
    console.error(error)
    shopStatus.value = value === 1 ? 0 : 1
    ElMessage.error('操作失败')
  }
}

const handleBusinessHoursChange = async () => {
  try {
    await shopApi.setBusinessHours(shopInfo.value.businessHours)
    ElMessage.success('营业时间已更新')
  } catch (error) {
    console.error(error)
    ElMessage.error('更新失败')
  }
}

onMounted(() => {
  loadShopInfo()
})
</script>
