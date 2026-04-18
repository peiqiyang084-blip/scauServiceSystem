import request from './request'

export const serviceOrderApi = {
  page(params) {
    return request.get('/admin/serviceOrder/page', { params })
  },
  userPage(params) {
    return request.get('/user/serviceOrder/historyOrders', { params })
  },
  add(data) {
    return request.post('/admin/serviceOrder', data)
  },
  userAdd(data) {
    return request.post('/user/serviceOrder', data)
  },
  update(data) {
    return request.put('/admin/serviceOrder', data)
  },
  delete(ids) {
    return request.delete('/admin/serviceOrder', { params: { ids: ids.join(',') } })
  },
  getById(id) {
    return request.get(`/admin/serviceOrder/${id}`)
  },
  userGetById(id) {
    return request.get(`/user/serviceOrder/${id}`)
  },
  confirm(id, runnerId) {
    return request.put(`/admin/serviceOrder/confirm/${id}`, null, { params: { runnerId } })
  },
  complete(id) {
    return request.put(`/admin/serviceOrder/complete/${id}`)
  },
  cancel(data) {
    return request.put('/admin/serviceOrder/cancel', data)
  },
  userCancel(id, cancelReason) {
    return request.put(`/user/serviceOrder/cancel/${id}`, null, { params: { cancelReason } })
  }
}
