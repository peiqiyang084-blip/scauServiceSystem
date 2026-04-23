/**
 * 网络请求封装
 * 支持 Mock 模式用于前端独立调试
 */
const config = require('../config/index.js')
const mock = require('./mock.js')

// 是否启用 Mock 模式（设为 false 则调用真实后端 API）
const MOCK_MODE = false

/**
 * 解析 Mock API 路径，返回对应的模拟数据
 */
function getMockData(url, method, data) {
  // 模拟登录
  if (url === '/user/user/login' && method === 'POST') {
    return Promise.resolve(mock.mockUserInfo)
  }

  // 模拟订单列表（首页）
  if (url === '/user/serviceOrder/list' && method === 'GET') {
    const list = mock.getMockOrderList()
    return Promise.resolve(list)
  }

  // 模拟历史订单（订单列表页）
  if (url === '/user/serviceOrder/historyOrders' && method === 'GET') {
    const list = mock.getMockOrderList()
    // 根据状态筛选
    let filteredList = list
    if (data && data.status !== undefined && data.status !== null) {
      filteredList = list.filter(item => item.status === data.status)
    }
    return Promise.resolve({
      records: filteredList,
      total: filteredList.length,
      page: data.page || 1,
      pageSize: data.pageSize || 10
    })
  }

  // 模拟订单详情
  const detailMatch = url.match(/\/user\/serviceOrder\/(\d+)/)
  if (detailMatch && method === 'GET') {
    return Promise.resolve(mock.getMockOrderDetail(parseInt(detailMatch[1])))
  }

  // 模拟取消订单
  const cancelMatch = url.match(/\/user\/serviceOrder\/cancel\/(\d+)/)
  if (cancelMatch && method === 'PUT') {
    return Promise.resolve(mock.cancelMockOrder(parseInt(cancelMatch[1])))
  }

  // 模拟创建订单
  if (url === '/user/serviceOrder' && method === 'POST') {
    return Promise.resolve(mock.addMockOrder(data))
  }

  // 模拟地址列表
  if (url === '/user/addressBook/list' && method === 'GET') {
    return Promise.resolve(mock.getMockAddressList())
  }

  // 模拟地址详情
  const addrDetailMatch = url.match(/\/user\/addressBook\/(\d+)/)
  if (addrDetailMatch && method === 'GET') {
    const list = mock.getMockAddressList()
    const address = list.find(item => item.id === parseInt(addrDetailMatch[1]))
    return Promise.resolve(address || list[0])
  }

  // 模拟删除地址
  if (url.match(/\/user\/addressBook\/(\d+)/) && method === 'DELETE') {
    const id = parseInt(url.match(/\/user\/addressBook\/(\d+)/)[1])
    return Promise.resolve(mock.deleteMockAddress(id))
  }

  // 模拟保存地址
  if (url === '/user/addressBook' && method === 'POST') {
    return Promise.resolve(mock.addMockAddress(data))
  }

  // 模拟更新地址
  if (url === '/user/addressBook' && method === 'PUT') {
    return Promise.resolve(mock.updateMockAddress(data))
  }

  // 模拟设置默认地址
  if (url === '/user/addressBook/default' && method === 'PUT') {
    const list = mock.getMockAddressList()
    // 先取消所有默认
    list.forEach(item => {
      item.isDefault = 0
    })
    // 设置新的默认
    const target = list.find(item => item.id === data.id)
    if (target) {
      target.isDefault = 1
    }
    // 保存更新
    wx.setStorageSync('mock_address_list', list)
    return Promise.resolve({ success: true })
  }

  // 模拟获取默认地址
  if (url === '/user/addressBook/default' && method === 'GET') {
    const list = mock.getMockAddressList()
    const defaultAddr = list.find(item => item.isDefault === 1)
    return Promise.resolve(defaultAddr || list[0] || null)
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
        // 后端 Token 名称为 authentication
        ...(token && { 'authentication': token }),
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
