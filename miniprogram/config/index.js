// 后端API基础配置
const config = {
  // 后端服务器地址（根据实际部署修改）
  baseURL: 'http://localhost:8080',
  // 超时时间（毫秒）
  timeout: 10000,
  // 用户端Token存储键名
  tokenKey: 'authentication',
  // 用户信息存储键名
  userInfoKey: 'userInfo'
}

module.exports = config
