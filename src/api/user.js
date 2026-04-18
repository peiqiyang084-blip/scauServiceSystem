import request from './request'

export const userApi = {
  login(data) {
    return request.post('/user/user/login', data)
  },
  sendCode(phone) {
    return request.post('/user/user/sendCode', { phone })
  }
}