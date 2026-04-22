/**
 * 用户服务层
 */
const http = require('../utils/request.js')

/**
 * 微信登录
 */
function login(code) {
  return http.post('/user/user/login', { code })
}

module.exports = {
  login
}
