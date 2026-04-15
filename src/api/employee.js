import request from './request'

export const employeeApi = {
  login(data) {
    return request.post('/admin/employee/login', data)
  },
  page(params) {
    return request.get('/admin/employee/page', { params })
  },
  add(data) {
    return request.post('/admin/employee', data)
  },
  update(data) {
    return request.put('/admin/employee', data)
  },
  delete(id) {
    return request.delete(`/admin/employee/${id}`)
  },
  enableStatus(id, status) {
    return request.post(`/admin/employee/status/${status}`, { id })
  }
}
