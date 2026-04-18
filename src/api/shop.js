import request from './request'

export const shopApi = {
  getInfo() {
    return request.get('/admin/shop')
  },
  getStatus() {
    return request.get('/admin/shop/status')
  },
  setStatus(status) {
    return request.put(`/admin/shop/${status}`)
  },
  setBusinessHours(businessHours) {
    return request.put('/admin/shop/businessHours', null, {
      params: { businessHours }
    })
  },
  getUserStatus() {
    return request.get('/user/shop/status')
  }
}
