import request from './request'

export const runnerApi = {
  getList(params) {
    return request.get('/admin/runner/page', { params })
  },
  audit(data) {
    return request.post('/admin/runner/audit', data)
  },
  updateStatus(data) {
    return request.put('/admin/runner/status', data)
  },
  getById(id) {
    return request.get(`/admin/runner/${id}`)
  }
}