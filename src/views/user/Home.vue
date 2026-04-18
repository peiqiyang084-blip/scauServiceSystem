<template>
  <div class="home-container">
    <!-- 店铺信息 -->
    <el-card class="shop-info-card">
      <div class="shop-header">
        <h2>{{ shopInfo.name }}</h2>
        <el-tag :type="shopStatus === 1 ? 'success' : 'danger'">
          {{ shopStatus === 1 ? '营业中' : '休息中' }}
        </el-tag>
      </div>
      <p class="business-hours">营业时间：{{ shopInfo.businessHours }}</p>
    </el-card>
    
    <!-- 服务分类 -->
    <div class="categories-section">
      <h3>选择服务类型</h3>
      <el-row :gutter="20">
        <el-col 
          v-for="category in categoryList" 
          :key="category.id" 
          :xs="12" 
          :sm="8" 
          :md="6"
        >
          <el-card 
            class="category-card" 
            @click="goToOrder(category.id)"
            :class="{ disabled: shopStatus !== 1 }"
          >
            <div class="category-icon">
              <el-icon v-if="category.type === 1"><Box /></el-icon>
              <el-icon v-else-if="category.type === 2"><Food /></el-icon>
              <el-icon v-else-if="category.type === 3"><Shop /></el-icon>
              <el-icon v-else-if="category.type === 4"><Restaurant /></el-icon>
            </div>
            <h4>{{ category.name }}</h4>
            <p>{{ getCategoryDesc(category.type) }}</p>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Box, Food, Shop, Restaurant } from '@element-plus/icons-vue'
import { shopApi } from '@/api/shop'
import { categoryApi } from '@/api/category'

const router = useRouter()
const shopInfo = ref({
  name: '',
  businessHours: ''
})
const shopStatus = ref(0)
const categoryList = ref([])

const loadShopInfo = async () => {
  try {
    const res = await shopApi.getUserStatus()
    shopInfo.value = res.data.shop
    shopStatus.value = res.data.status
  } catch (error) {
    console.error(error)
    // 默认值
    shopInfo.value = {
      name: '花农跑腿帮',
      businessHours: '08:00-22:00'
    }
    shopStatus.value = 1
  }
}

const loadCategories = async () => {
  try {
    const res = await categoryApi.userList()
    categoryList.value = res.data
  } catch (error) {
    console.error(error)
  }
}

const getCategoryDesc = (type) => {
  const descMap = {
    1: '快递代取服务',
    2: '外卖代取服务', 
    3: '校园超市代购',
    4: '小吃街代购'
  }
  return descMap[type] || ''
}

const goToOrder = (categoryId) => {
  if (shopStatus.value !== 1) {
    ElMessage.warning('店铺当前休息中，无法下单')
    return
  }
  router.push(`/user/order/${categoryId}`)
}

onMounted(() => {
  loadShopInfo()
  loadCategories()
})
</script>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
}

.shop-info-card {
  margin-bottom: 30px;
}

.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.business-hours {
  color: #666;
  margin: 0;
}

.categories-section h3 {
  margin-bottom: 20px;
  color: #333;
}

.category-card {
  cursor: pointer;
  text-align: center;
  transition: all 0.3s;
  height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.category-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.category-icon {
  font-size: 32px;
  color: #409eff;
  margin-bottom: 10px;
}

.category-card h4 {
  margin: 5px 0;
  font-size: 16px;
}

.category-card p {
  margin: 0;
  font-size: 12px;
  color: #666;
}
</style>