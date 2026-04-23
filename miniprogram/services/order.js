/**
 * 订单服务层
 */
const http = require('../utils/request.js')

/**
 * 创建订单
 */
function createOrder(data) {
  return http.post('/user/serviceOrder', data)
}

/**
 * 查询订单列表（按分类）
 */
function getOrderList(categoryId) {
  // 只有传入有效 categoryId 时才传递
  const data = categoryId ? { categoryId } : {}
  return http.get('/user/serviceOrder/list', data)
}

/**
 * 查询订单详情
 */
function getOrderDetail(id) {
  return http.get(`/user/serviceOrder/${id}`)
}

/**
 * 取消订单
 */
function cancelOrder(id, cancelReason) {
  return http.put(`/user/serviceOrder/cancel/${id}`, { cancelReason })
}

/**
 * 历史订单分页查询
 */
function getHistoryOrders(params) {
  return http.get('/user/serviceOrder/historyOrders', params)
}

/**
 * 获取服务分类列表
 */
function getCategoryList() {
  return http.get('/admin/category/list')
}

module.exports = {
  createOrder,
  getOrderList,
  getOrderDetail,
  cancelOrder,
  getHistoryOrders,
  getCategoryList
}
