/**
 * Mock 数据 - 用于前端独立调试
 * 模拟后端 API 返回数据
 */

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
      price: 5.00,
      status: 1,
      statusText: '待接单',
      address: '华南农业大学启林南宿舍区',
      createTime: '2026-04-21 10:30:00'
    },
    {
      id: 2,
      orderNo: 'ORD20260420002',
      categoryId: 2,
      categoryName: '外卖代取',
      title: '取西园外卖',
      description: '手机尾号：1234',
      price: 3.00,
      status: 4,
      statusText: '已完成',
      address: '华南农业大学泰山区',
      createTime: '2026-04-20 12:15:00',
      completeTime: '2026-04-20 12:35:00'
    }
  ],

  // 模拟地址列表
  mockAddressList: [
    {
      id: 1,
      name: '张三',
      phone: '13800138000',
      address: '华南农业大学启林南宿舍区',
      detail: '启林南 32栋 201',
      isDefault: true
    },
    {
      id: 2,
      name: '李四',
      phone: '13900139000',
      address: '华南农业大学泰山区',
      detail: '泰山学生宿舍 5栋 305',
      isDefault: false
    }
  ],

  // 模拟订单详情
  mockOrderDetail: {
    id: 1,
    orderNo: 'ORD20260421001',
    categoryId: 1,
    categoryName: '快递代取',
    title: '取菜鸟驿站快递',
    description: '取件码：12-3-4567',
    price: 5.00,
    status: 1,
    statusText: '待接单',
    pickupAddress: '菜鸟驿站（启林南店）',
    deliveryAddress: '华南农业大学启林南宿舍区 32栋 201',
    createTime: '2026-04-21 10:30:00',
    remark: ''
  }
}
