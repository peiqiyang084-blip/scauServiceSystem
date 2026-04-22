/**
 * 登录页面
 */
const auth = require('../../utils/auth.js')

Page({
  data: {
    loading: false
  },

  /**
   * 微信登录
   */
  async handleLogin() {
    this.setData({ loading: true })

    try {
      await auth.wxLogin()
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })

      // 更新全局登录状态
      const app = getApp()
      app.updateLoginStatus()

      // 跳转到首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    } catch (error) {
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  }
})
