/**
 * 认证工具
 */
const config = require('../config/index.js')
const http = require('./request.js')
const mock = require('./mock.js')

// Mock 模式自动登录
const MOCK_MODE = true

/**
 * 检查登录状态
 */
function checkLogin() {
  const token = wx.getStorageSync(config.tokenKey)
  return !!token
}

/**
 * 获取用户信息
 */
function getUserInfo() {
  return wx.getStorageSync(config.userInfoKey)
}

/**
 * 保存用户信息
 */
function saveUserInfo(userInfo) {
  wx.setStorageSync(config.tokenKey, userInfo.token)
  wx.setStorageSync(config.userInfoKey, userInfo)
}

/**
 * 退出登录
 */
function logout() {
  wx.removeStorageSync(config.tokenKey)
  wx.removeStorageSync(config.userInfoKey)
}

/**
 * 微信登录
 */
async function wxLogin() {
  // Mock 模式
  if (MOCK_MODE) {
    const mockUser = mock.mockUserInfo
    saveUserInfo(mockUser)
    return mockUser
  }

  // 真实登录
  try {
    const { code } = await wx.login()
    const userInfo = await http.post('/user/user/login', { code })
    saveUserInfo(userInfo)
    return userInfo
  } catch (error) {
    console.error('登录失败:', error)
    throw error
  }
}

module.exports = {
  checkLogin,
  getUserInfo,
  saveUserInfo,
  logout,
  wxLogin
}
