import request from './request'

export const categoryApi = {
  page(params) {
    return request.get('/admin/category/page', { params })
  },
  list(params) {
    return request.get('/admin/category/list', { params })
  },
  userList() {
    return request.get('/user/category/list')
  },
  add(data) {
    return request.post('/admin/category', data)
  },
  update(data) {
    return request.put('/admin/category', data)
  },
  delete(id) {
    return request.delete(`/admin/category/${id}`)
  },
  enableStatus(id, status) {
    return request.post(`/admin/category/status/${status}`, { id })
  }
}
