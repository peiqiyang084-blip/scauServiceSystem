import request from './request'

export const dishApi = {
  page(params) {
    return request.get('/admin/dish/page', { params })
  },
  add(data) {
    return request.post('/admin/dish', data)
  },
  update(data) {
    return request.put('/admin/dish', data)
  },
  delete(ids) {
    return request.delete('/admin/dish', { params: { ids: ids.join(',') } })
  },
  getById(id) {
    return request.get(`/admin/dish/${id}`)
  },
  enableStatus(id, status) {
    return request.post(`/admin/dish/status/${status}`, { id })
  },
  list(categoryId) {
    return request.get('/admin/dish/list', { params: { categoryId } })
  }
}
