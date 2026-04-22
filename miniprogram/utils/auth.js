/**
 * 认证工具
 */
const config = require('../config/index.js')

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
  if (userInfo.token) {
    wx.setStorageSync(config.tokenKey, userInfo.token)
  }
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
 * 微信登录 - 获取用户信息
 * 使用 wx.getUserProfile 获取用户头像和昵称
 */
function wxLogin() {
  return new Promise((resolve, reject) => {
    // 获取微信用户信息
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (userRes) => {
        console.log('获取用户信息成功:', userRes.userInfo)
        
        // 调用后端接口登录（Mock模式直接使用用户信息）
        const userInfo = {
          id: Date.now(),
          nickname: userRes.userInfo.nickName,
          avatar: userRes.userInfo.avatarUrl,
          city: userRes.userInfo.city,
          province: userRes.userInfo.province,
          country: userRes.userInfo.country,
          gender: userRes.userInfo.gender,
          language: userRes.userInfo.language,
          token: 'wx_token_' + Date.now()
        }
        
        // 保存用户信息
        saveUserInfo(userInfo)
        resolve(userInfo)
      },
      fail: (err) => {
        console.error('获取用户信息失败:', err)
        // 用户拒绝授权，使用默认信息
        if (err.errMsg && err.errMsg.includes('auth deny')) {
          wx.showToast({
            title: '您已拒绝授权',
            icon: 'none'
          })
        }
        reject(err)
      }
    })
  })
}

module.exports = {
  checkLogin,
  getUserInfo,
  saveUserInfo,
  logout,
  wxLogin
}
