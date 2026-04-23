/**
 * 华农跑腿帮 - 校园跑腿平台用户端
 * 小程序入口文件
 */
const auth = require('./utils/auth.js')

App({
  globalData: {
    userInfo: null,
    isLogin: false,
    baseUrl: 'http://localhost:8080'
  },

  onLaunch() {
    // 检查登录状态
    this.globalData.isLogin = auth.checkLogin()
    this.globalData.userInfo = auth.getUserInfo()
  },

  onShow() {
    // 每次小程序显示时检查登录状态
    this.globalData.isLogin = auth.checkLogin()
    this.globalData.userInfo = auth.getUserInfo()
  },

  /**
   * 更新全局登录状态
   */
  updateLoginStatus() {
    this.globalData.isLogin = auth.checkLogin()
    this.globalData.userInfo = auth.getUserInfo()
  }
})
