import request from './request'

export const serviceOrderApi = {
  page(params) {
    return request.get('/admin/serviceOrder/page', { params })
  },
  add(data) {
    return request.post('/admin/serviceOrder', data)
  },
  update(data) {
    return request.put('/admin/serviceOrder', data)
  },
  delete(id) {
    return request.delete(`/admin/serviceOrder/${id}`)
  },
  getById(id) {
    return request.get(`/admin/serviceOrder/${id}`)
  },
  accept(id) {
    return request.put(`/admin/serviceOrder/accept/${id}`)
  },
  complete(id) {
    return request.put(`/admin/serviceOrder/complete/${id}`)
  },
  cancel(data) {
    return request.put('/admin/serviceOrder/cancel', data)
  }
}
