/**
 * 个人中心页面
 */
const auth = require('../../utils/auth.js')
const orderService = require('../../services/order.js')

Page({
  data: {
    isLogin: false,
    userInfo: {
      avatar: '',
      nickname: '',
      id: ''
    },
    orderStats: {
      pending: 0,
      processing: 0,
      completed: 0,
      cancelled: 0
    }
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
    if (this.data.isLogin) {
      this.loadOrderStats()
    }
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const loginStatus = auth.checkLogin()
    const storedUserInfo = auth.getUserInfo() || {}
    
    // 确保用户信息字段正确映射
    const userInfo = {
      avatar: storedUserInfo.avatar || storedUserInfo.avatarUrl || '',
      nickname: storedUserInfo.nickname || storedUserInfo.nickName || '用户',
      id: storedUserInfo.id || ''
    }

    this.setData({
      isLogin: loginStatus,
      userInfo: userInfo
    })
  },

  /**
   * 加载订单统计数据
   */
  async loadOrderStats() {
    const statuses = [0, 1, 2, 3]
    const stats = { pending: 0, processing: 0, completed: 0, cancelled: 0 }

    try {
      await Promise.all(statuses.map(async (status) => {
        try {
          const result = await orderService.getHistoryOrders({
            status,
            page: 1,
            pageSize: 1
          })
          const count = result.total || 0
          switch (status) {
            case 0: stats.pending = count; break
            case 1: stats.processing = count; break
            case 2: stats.completed = count; break
            case 3: stats.cancelled = count; break
          }
        } catch (e) {}
      }))

      this.setData({ orderStats: stats })
    } catch (err) {
      console.error('加载订单统计失败:', err)
    }
  },

  /**
   * 登录
   */
  onLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  /**
   * 查看订单
   */
  onViewOrder(e) {
    if (!this.data.isLogin) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    wx.switchTab({
      url: '/pages/order/list/list'
    })
  },

  /**
   * 页面导航
   */
  onNavigateTo(e) {
    const url = e.currentTarget.dataset.url
    if (!url) return

    if (!this.data.isLogin) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }

    const tabBarPages = ['/pages/index/index', '/pages/order/list/list', '/pages/profile/profile']
    if (tabBarPages.includes(url)) {
      wx.switchTab({ url })
    } else {
      wx.navigateTo({ url })
    }
  },

  /**
   * 显示关于我们
   */
  onShowAbout() {
    wx.showModal({
      title: '关于我们',
      content: '华农跑腿帮 v1.0.0\n\n校园跑腿，贴心服务\n\n为华南农业大学师生提供便捷的跑腿服务平台',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  /**
   * 退出登录
   */
  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      confirmText: '退出',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          auth.logout()
          this.setData({
            isLogin: false,
            userInfo: {
              avatar: '',
              nickname: '',
              id: ''
            },
            orderStats: {
              pending: 0,
              processing: 0,
              completed: 0,
              cancelled: 0
            }
          })
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  }
})
