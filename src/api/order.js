import request from './request'

export const orderApi = {
  page(params) {
    return request.get('/admin/order/conditionSearch', { params })
  },
  getById(id) {
    return request.get(`/admin/order/details/${id}`)
  },
  cancel(data) {
    return request.put('/admin/order/cancel', data)
  },
  confirm(data) {
    return request.put('/admin/order/confirm', data)
  },
  reject(data) {
    return request.put('/admin/order/rejection', data)
  },
  complete(id) {
    return request.put(`/admin/order/complete/${id}`)
  },
  delivery(id) {
    return request.put(`/admin/order/delivery/${id}`)
  }
}
