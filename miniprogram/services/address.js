/**
 * 地址服务层
 */
const http = require('../utils/request.js')

/**
 * 查询所有地址
 */
function getAddressList() {
  return http.get('/user/addressBook/list')
}

/**
 * 新增地址
 */
function addAddress(data) {
  return http.post('/user/addressBook', data)
}

/**
 * 查询地址详情
 */
function getAddressDetail(id) {
  return http.get(`/user/addressBook/${id}`)
}

/**
 * 修改地址
 */
function updateAddress(data) {
  return http.put('/user/addressBook', data)
}

/**
 * 设置默认地址
 */
function setDefaultAddress(id) {
  return http.put('/user/addressBook/default', { id })
}

/**
 * 删除地址
 */
function deleteAddress(id) {
  return http.delete('/user/addressBook', { id })
}

/**
 * 查询默认地址
 */
function getDefaultAddress() {
  return http.get('/user/addressBook/default')
}

module.exports = {
  getAddressList,
  addAddress,
  getAddressDetail,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
  getDefaultAddress
}
