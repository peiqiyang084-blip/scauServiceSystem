import request from './request'

export const setmealApi = {
  page(params) {
    return request.get('/admin/setmeal/page', { params })
  },
  add(data) {
    return request.post('/admin/setmeal', data)
  },
  update(data) {
    return request.put('/admin/setmeal', data)
  },
  delete(ids) {
    return request.delete('/admin/setmeal', { params: { ids: ids.join(',') } })
  },
  getById(id) {
    return request.get(`/admin/setmeal/${id}`)
  },
  enableStatus(id, status) {
    return request.post(`/admin/setmeal/status/${status}`, { id })
  }
}
