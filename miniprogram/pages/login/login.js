/**
 * 登录页面
 */
const auth = require('../../utils/auth.js')

Page({
  data: {
    loading: false,
    avatarUrl: '',
    nickname: ''
  },

  /**
   * 选择头像
   */
  onChooseAvatar(e) {
    console.log('选择头像:', e.detail)
    this.setData({
      avatarUrl: e.detail.avatarUrl
    })
  },

  /**
   * 昵称输入
   */
  onNicknameInput(e) {
    this.setData({
      nickname: e.detail.value
    })
  },

  /**
   * 确认登录
   */
  async handleLogin() {
    if (this.data.loading) return
    
    const { avatarUrl, nickname } = this.data
    
    if (!nickname) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none'
      })
      return
    }

    this.setData({ loading: true })

    try {
      // 获取微信登录凭证
      const loginRes = await wx.login()
      
      // 调用后端登录接口
      const app = getApp()
      const result = await new Promise((resolve, reject) => {
        wx.request({
          url: app.globalData.baseUrl + '/user/user/login',
          method: 'POST',
          header: { 'Content-Type': 'application/json' },
          data: { code: loginRes.code },
          success: (res) => {
            if (res.data.code === 1) {
              resolve(res.data.data)
            } else {
              reject(new Error(res.data.msg || '登录失败'))
            }
          },
          fail: (err) => reject(new Error('网络请求失败'))
        })
      })

      // 保存用户信息和真实 Token
      const userInfo = {
        id: result.id,
        openid: result.openid,
        nickname: nickname,
        avatar: avatarUrl || 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRnJCJ1aPAK2dQagdusBZg/0',
        token: result.token
      }
      
      auth.saveUserInfo(userInfo)
      
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })

      // 更新全局登录状态
      app.updateLoginStatus()

      // 跳转到首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    } catch (error) {
      console.error('登录失败:', error)
      wx.showToast({
        title: error.message || '登录失败，请重试',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 显示用户协议
   */
  onShowAgreement() {
    wx.showModal({
      title: '用户服务协议',
      content: '这里是用户服务协议的内容...',
      showCancel: false
    })
  },

  /**
   * 显示隐私政策
   */
  onShowPrivacy() {
    wx.showModal({
      title: '隐私政策',
      content: '这里是隐私政策的内容...',
      showCancel: false
    })
  }
})
