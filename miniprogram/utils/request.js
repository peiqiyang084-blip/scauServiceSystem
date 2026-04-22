/**
 * 网络请求封装
 * 支持 Mock 模式用于前端独立调试
 */
const config = require('../config/index.js')
const mock = require('./mock.js')

// 是否启用 Mock 模式（设为 true 则使用本地模拟数据）
const MOCK_MODE = true

/**
 * 解析 Mock API 路径，返回对应的模拟数据
 */
function getMockData(url, method, data) {
  // 模拟登录
  if (url === '/user/user/login' && method === 'POST') {
    return Promise.resolve(mock.mockUserInfo)
  }

  // 模拟订单列表
  if (url === '/user/serviceOrder/list' && method === 'GET') {
    return Promise.resolve(mock.mockOrderList)
  }

  // 模拟订单详情
  if (url.match(/\/user\/serviceOrder\/\d+/) && method === 'GET') {
    return Promise.resolve(mock.mockOrderDetail)
  }

  // 模拟历史订单
  if (url === '/user/serviceOrder/historyOrders' && method === 'GET') {
    return Promise.resolve(mock.mockOrderList)
  }

  // 模拟取消订单
  if (url.match(/\/user\/serviceOrder\/cancel\/\d+/) && method === 'PUT') {
    return Promise.resolve({ success: true })
  }

  // 模拟创建订单
  if (url === '/user/serviceOrder' && method === 'POST') {
    return Promise.resolve({ id: Date.now(), orderNo: 'ORD' + Date.now() })
  }

  // 模拟地址列表
  if (url === '/user/address/list' && method === 'GET') {
    return Promise.resolve(mock.mockAddressList)
  }

  // 模拟删除地址
  if (url.match(/\/user\/address\/\d+/) && method === 'DELETE') {
    return Promise.resolve({ success: true })
  }

  // 模拟保存地址
  if (url === '/user/address' && method === 'POST') {
    return Promise.resolve({ id: Date.now() })
  }

  // 模拟分类列表
  if (url === '/admin/category/list' && method === 'GET') {
    return Promise.resolve(mock.mockCategories)
  }

  console.warn('[Mock] 未配置的 API:', method, url)
  return Promise.resolve(null)
}

/**
 * 封装微信请求
 */
function request(options) {
  // Mock 模式
  if (MOCK_MODE) {
    return getMockData(options.url, options.method || 'GET', options.data)
  }

  // 真实请求模式
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync(config.tokenKey)

    wx.request({
      url: config.baseURL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        ...(token && { [config.tokenKey]: token }),
        ...options.header
      },
      timeout: config.timeout,
      success: (res) => {
        if (res.statusCode === 200) {
          if (res.data.code === 1) {
            resolve(res.data.data)
          } else {
            wx.showToast({
              title: res.data.msg || '请求失败',
              icon: 'none'
            })
            reject(res.data)
          }
        } else {
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          })
          reject(res)
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '网络请求失败',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

// GET请求
const get = (url, data) => request({ url, method: 'GET', data })

// POST请求
const post = (url, data) => request({ url, method: 'POST', data })

// PUT请求
const put = (url, data) => request({ url, method: 'PUT', data })

// DELETE请求
const del = (url, data) => request({ url, method: 'DELETE', data })

module.exports = {
  get,
  post,
  put,
  del,
  request
}
