/**
 * 首页
 */
const orderService = require('../../services/order.js')
const auth = require('../../utils/auth.js')

Page({
  data: {
    categories: [
      { id: 1, name: '快递代取', icon: '/assets/icons/express.png' },
      { id: 2, name: '外卖代取', icon: '/assets/icons/takeout.png' },
      { id: 3, name: '校园超市', icon: '/assets/icons/supermarket.png' },
      { id: 4, name: '小吃街', icon: '/assets/icons/snack.png' }
    ],
    orderList: [],
    isLogin: false,
    showLoginTip: false
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
    if (auth.checkLogin()) {
      this.loadOrders()
    }
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const isLogin = auth.checkLogin()
    this.setData({ 
      isLogin,
      showLoginTip: !isLogin
    })
  },

  /**
   * 去登录
   */
  goToLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  /**
   * 加载订单列表
   */
  async loadOrders() {
    try {
      const result = await orderService.getOrderList()
      this.setData({ orderList: result || [] })
    } catch (error) {
      console.error('加载订单失败:', error)
    }
  },

  /**
   * 搜索点击
   */
  onSearchTap() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  /**
   * 点击服务分类
   */
  onCategoryTap(e) {
    if (!auth.checkLogin()) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      return
    }
    const categoryId = e.currentTarget.dataset.id
    const categoryName = e.currentTarget.dataset.name
    wx.navigateTo({
      url: `/pages/order/create/create?categoryId=${categoryId}&name=${categoryName}`
    })
  },

  /**
   * 快捷入口 - 我的订单
   */
  onQuickOrder() {
    if (!auth.checkLogin()) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      return
    }
    wx.switchTab({
      url: '/pages/order/list/list'
    })
  },

  /**
   * 快捷入口 - 地址管理
   */
  onQuickAddress() {
    if (!auth.checkLogin()) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      return
    }
    wx.navigateTo({
      url: '/pages/address/list/list'
    })
  },

  /**
   * 快捷入口 - 使用帮助
   */
  onQuickHelp() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  /**
   * 发布订单
   */
  onCreateOrder() {
    if (!auth.checkLogin()) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      return
    }
    wx.navigateTo({
      url: '/pages/order/create/create'
    })
  }
})
