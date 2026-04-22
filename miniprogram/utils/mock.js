/**
 * Mock 数据 - 用于前端独立调试
 * 模拟后端 API 返回数据
 */

// 初始地址数据
const defaultAddressList = [
  {
    id: 1,
    consignee: '张三',
    phone: '13800138000',
    sex: '1',
    provinceName: '广东省',
    cityName: '广州市',
    districtName: '天河区',
    detail: '启林南 32栋 201',
    label: '家',
    isDefault: 1
  },
  {
    id: 2,
    consignee: '李四',
    phone: '13900139000',
    sex: '2',
    provinceName: '广东省',
    cityName: '广州市',
    districtName: '天河区',
    detail: '泰山学生宿舍 5栋 305',
    label: '公司',
    isDefault: 0
  }
]

// 初始订单数据
const defaultOrderList = [
  {
    id: 1,
    orderNo: 'ORD20260421001',
    categoryId: 1,
    categoryName: '快递代取',
    title: '取菜鸟驿站快递',
    description: '取件码：12-3-4567',
    pickupLocation: '菜鸟驿站（启林南店）',
    dormitoryAddress: '华南农业大学启林南宿舍区32栋201',
    serviceFee: 5.00,
    status: 0,
    statusText: '待接单',
    address: '华南农业大学启林南宿舍区',
    createTime: '2026-04-21 10:30:00',
    updateTime: '2026-04-21 10:30:00'
  },
  {
    id: 2,
    orderNo: 'ORD20260420002',
    categoryId: 2,
    categoryName: '外卖代取',
    title: '取西园外卖',
    description: '手机尾号：1234',
    pickupLocation: '西园食堂',
    dormitoryAddress: '华南农业大学泰山区5栋305',
    serviceFee: 3.00,
    status: 2,
    statusText: '已完成',
    address: '华南农业大学泰山区',
    createTime: '2026-04-20 12:15:00',
    updateTime: '2026-04-20 12:35:00'
  }
]

// 本地存储的地址数据（运行时）
let localAddressList = []

// 本地存储的订单数据（运行时）
let localOrderList = []

// 初始化数据（如果本地存储为空，使用默认数据）
function initLocalData() {
  try {
    // 初始化地址
    const savedAddress = wx.getStorageSync('mock_address_list')
    if (!savedAddress || savedAddress.length === 0) {
      wx.setStorageSync('mock_address_list', defaultAddressList)
    }
    localAddressList = wx.getStorageSync('mock_address_list') || defaultAddressList

    // 初始化订单
    const savedOrder = wx.getStorageSync('mock_order_list')
    if (!savedOrder || savedOrder.length === 0) {
      wx.setStorageSync('mock_order_list', defaultOrderList)
    }
    localOrderList = wx.getStorageSync('mock_order_list') || defaultOrderList
  } catch (e) {
    console.error('初始化本地数据失败:', e)
    localAddressList = defaultAddressList
    localOrderList = defaultOrderList
  }
}

// 页面加载时自动初始化
initLocalData()

// 保存地址到本地存储
function saveLocalAddresses() {
  try {
    wx.setStorageSync('mock_address_list', localAddressList)
  } catch (e) {
    console.error('保存地址失败:', e)
  }
}

// 加载本地存储的地址
function loadLocalAddresses() {
  try {
    const saved = wx.getStorageSync('mock_address_list')
    if (saved && saved.length > 0) {
      localAddressList = saved
    } else {
      // 使用默认数据
      localAddressList = [...defaultAddressList]
      saveLocalAddresses()
    }
  } catch (e) {
    localAddressList = [...defaultAddressList]
  }
}

// 保存订单到本地存储
function saveLocalOrders() {
  try {
    wx.setStorageSync('mock_order_list', localOrderList)
  } catch (e) {
    console.error('保存订单失败:', e)
  }
}

// 加载本地存储的订单
function loadLocalOrders() {
  try {
    const saved = wx.getStorageSync('mock_order_list')
    if (saved && saved.length > 0) {
      localOrderList = saved
    } else {
      // 使用默认数据
      localOrderList = [...defaultOrderList]
      saveLocalOrders()
    }
  } catch (e) {
    localOrderList = [...defaultOrderList]
  }
}

module.exports = {
  // 模拟用户信息
  mockUserInfo: {
    id: 1,
    username: 'test_user',
    nickname: '测试用户',
    phone: '13800138000',
    avatar: 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRnJCJ1aPAK2dQagdusBZg/0',
    token: 'mock_token_123456'
  },

  // 模拟服务分类
  mockCategories: [
    { id: 1, name: '快递代取', icon: '/assets/icons/express.png', description: '帮你取快递' },
    { id: 2, name: '外卖代取', icon: '/assets/icons/takeout.png', description: '帮你取外卖' },
    { id: 3, name: '校园超市', icon: '/assets/icons/supermarket.png', description: '超市代购' },
    { id: 4, name: '小吃街', icon: '/assets/icons/snack.png', description: '小吃代买' }
  ],

  // 模拟订单列表
  mockOrderList: [
    {
      id: 1,
      orderNo: 'ORD20260421001',
      categoryId: 1,
      categoryName: '快递代取',
      title: '取菜鸟驿站快递',
      description: '取件码：12-3-4567',
      pickupLocation: '菜鸟驿站（启林南店）',
      dormitoryAddress: '华南农业大学启林南宿舍区32栋201',
      serviceFee: 5.00,
      price: 5.00,
      status: 0,
      statusText: '待接单',
      address: '华南农业大学启林南宿舍区',
      createTime: '2026-04-21 10:30:00',
      updateTime: '2026-04-21 10:30:00'
    },
    {
      id: 2,
      orderNo: 'ORD20260420002',
      categoryId: 2,
      categoryName: '外卖代取',
      title: '取西园外卖',
      description: '手机尾号：1234',
      pickupLocation: '西园食堂',
      dormitoryAddress: '华南农业大学泰山区5栋305',
      serviceFee: 3.00,
      price: 3.00,
      status: 2,
      statusText: '已完成',
      address: '华南农业大学泰山区',
      createTime: '2026-04-20 12:15:00',
      updateTime: '2026-04-20 12:35:00'
    }
  ],

  // 获取地址列表（支持本地存储）
  getMockAddressList() {
    loadLocalAddresses()
    return localAddressList
  },

  // 添加地址
  addMockAddress(address) {
    loadLocalAddresses()
    
    // 如果设置为默认地址，先取消其他默认
    if (address.isDefault === 1) {
      localAddressList.forEach(item => {
        item.isDefault = 0
      })
    }
    
    const newAddress = {
      ...address,
      id: Date.now()
    }
    localAddressList.unshift(newAddress)
    saveLocalAddresses()
    return newAddress
  },

  // 更新地址
  updateMockAddress(address) {
    loadLocalAddresses()
    
    // 如果设置为默认地址，先取消其他默认
    if (address.isDefault === 1) {
      localAddressList.forEach(item => {
        item.isDefault = 0
      })
    }
    
    const index = localAddressList.findIndex(item => item.id === address.id)
    if (index !== -1) {
      localAddressList[index] = address
      saveLocalAddresses()
    }
    return address
  },

  // 删除地址
  deleteMockAddress(id) {
    loadLocalAddresses()
    localAddressList = localAddressList.filter(item => item.id !== id)
    saveLocalAddresses()
    return { success: true }
  },

  // 获取订单列表
  getMockOrderList() {
    loadLocalOrders()
    return localOrderList
  },

  // 添加订单
  addMockOrder(order) {
    loadLocalOrders()
    const statusMap = { 0: '待接单', 1: '进行中', 2: '已完成', 3: '已取消' }
    const categoryMap = { 1: '快递代取', 2: '外卖代取', 3: '校园超市', 4: '小吃街' }
    const now = new Date().toLocaleString()
    const newOrder = {
      id: Date.now(),
      orderNo: 'ORD' + Date.now(),
      categoryId: order.categoryId,
      categoryName: categoryMap[order.categoryId] || '其他服务',
      title: order.pickupLocation || '代取服务',
      description: order.description || order.remark || '',
      pickupLocation: order.pickupLocation || '',
      dormitoryAddress: order.dormitoryAddress || '',
      serviceFee: parseFloat(order.serviceFee) || parseFloat(order.price) || 0,
      price: parseFloat(order.serviceFee) || parseFloat(order.price) || 0,
      status: 0,
      statusText: statusMap[0],
      address: order.dormitoryAddress || '',
      createTime: now,
      updateTime: now
    }
    localOrderList.unshift(newOrder)
    saveLocalOrders()
    return newOrder
  },

  // 取消订单
  cancelMockOrder(id) {
    loadLocalOrders()
    const order = localOrderList.find(item => item.id === id)
    if (order) {
      order.status = 3
      order.statusText = '已取消'
      saveLocalOrders()
    }
    return { success: true }
  },

  // 获取订单详情
  getMockOrderDetail(id) {
    loadLocalOrders()
    const order = localOrderList.find(item => item.id === id)
    if (order) {
      return order
    }
    return {
      id: 1,
      orderNo: 'ORD20260421001',
      categoryId: 1,
      categoryName: '快递代取',
      title: '取菜鸟驿站快递',
      description: '取件码：12-3-4567',
      pickupLocation: '菜鸟驿站（启林南店）',
      dormitoryAddress: '华南农业大学启林南宿舍区32栋201',
      serviceFee: 5.00,
      price: 5.00,
      status: 0,
      statusText: '待接单',
      address: '华南农业大学启林南宿舍区',
      createTime: '2026-04-21 10:30:00',
      updateTime: '2026-04-21 10:30:00',
      remark: ''
    }
  },

  // 模拟订单详情
  mockOrderDetail: {
    id: 1,
    orderNo: 'ORD20260421001',
    categoryId: 1,
    categoryName: '快递代取',
    title: '取菜鸟驿站快递',
    description: '取件码：12-3-4567',
    pickupLocation: '菜鸟驿站（启林南店）',
    dormitoryAddress: '华南农业大学启林南宿舍区32栋201',
    serviceFee: 5.00,
    price: 5.00,
    status: 0,
    statusText: '待接单',
    address: '华南农业大学启林南宿舍区',
    createTime: '2026-04-21 10:30:00',
    updateTime: '2026-04-21 10:30:00',
    remark: ''
  }
}
