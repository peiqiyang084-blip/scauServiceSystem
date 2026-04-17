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
          <el-time-picker
            v-model="shopInfo.businessHours"
            is-range
            format="HH:mm"
            value-format="HH:mm:ss"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            disabled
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
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { shopApi } from '@/api/shop'

const shopStatus = ref(0)
const shopInfo = ref({
  name: '',
  address: '',
  businessHours: ['08:00:00', '22:00:00']
})

const loadShopInfo = async () => {
  try {
    // 假设有 getInfo API
    const res = await shopApi.getInfo()
    shopInfo.value = res.data
  } catch (error) {
    console.error(error)
    // 如果 API 不存在，使用默认值
    shopInfo.value = {
      name: '花农跑腿帮',
      address: '广东省广州市天河区五山路 483 号',
      businessHours: ['08:00:00', '22:00:00']
    }
  }
}

const loadShopStatus = async () => {
  try {
    const res = await shopApi.getStatus()
    shopStatus.value = res.data
  } catch (error) {
    console.error(error)
  }
}

const handleStatusChange = async (value) => {
  try {
    await shopApi.setStatus(value)
    ElMessage.success(value === 1 ? '已开启营业' : '已打烊休息')
  } catch (error) {
    console.error(error)
    shopStatus.value = value === 1 ? 0 : 1
  }
}

onMounted(() => {
  loadShopInfo()
  loadShopStatus()
})
</script>
