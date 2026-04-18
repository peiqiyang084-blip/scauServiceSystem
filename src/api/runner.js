import request from './request'

export const runnerApi = {
  getList(params) {
    return request.get('/admin/runner/page', { params })
  },
  getAvailableRunners() {
    return request.get('/admin/runner/available')
  },
  getNextNumber(year) {
    return request.get('/admin/runner/next-number', { params: { year } })
  },
  create(data) {
    return request.post('/admin/runner', data)
  },
  audit(data) {
    return request.post('/admin/runner/audit', data)
  },
  updateStatus(data) {
    return request.put('/admin/runner/status', data)
  },
  updateAvailable(data) {
    return request.put('/admin/runner/isAvailable', data)
  },
  getById(id) {
    return request.get(`/admin/runner/${id}`)
  }
}
