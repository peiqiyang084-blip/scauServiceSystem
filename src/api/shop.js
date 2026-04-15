import request from './request'

export const shopApi = {
  getStatus() {
    return request.get('/admin/shop/status')
  },
  setStatus(status) {
    return request.put(`/admin/shop/${status}`)
  }
}
