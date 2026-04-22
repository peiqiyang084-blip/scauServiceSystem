/**
 * 格式化工具函数
 */

/**
 * 格式化日期时间
 * @param {Date|string|number} date - 日期
 * @param {string} format - 格式模板
 */
const formatDateTime = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  if (!date) return ''
  
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 格式化日期
 * @param {Date|string|number} date - 日期
 */
const formatDate = (date) => {
  return formatDateTime(date, 'YYYY-MM-DD')
}

/**
 * 格式化时间
 * @param {Date|string|number} date - 日期
 */
const formatTime = (date) => {
  return formatDateTime(date, 'HH:mm')
}

/**
 * 格式化金额
 * @param {number} amount - 金额
 * @param {number} decimals - 小数位数
 */
const formatMoney = (amount, decimals = 2) => {
  if (amount === null || amount === undefined) return '0.00'
  return Number(amount).toFixed(decimals)
}

/**
 * 格式化手机号（中间四位隐藏）
 * @param {string} phone - 手机号
 */
const formatPhone = (phone) => {
  if (!phone || phone.length !== 11) return phone
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

/**
 * 获取订单状态文本
 * @param {number} status - 状态码
 */
const getOrderStatusText = (status) => {
  const statusMap = {
    0: '待接单',
    1: '进行中',
    2: '已完成',
    3: '已取消'
  }
  return statusMap[status] || '未知状态'
}

/**
 * 获取订单状态颜色
 * @param {number} status - 状态码
 */
const getOrderStatusColor = (status) => {
  const colorMap = {
    0: '#FF9800',
    1: '#2196F3',
    2: '#4CAF50',
    3: '#999999'
  }
  return colorMap[status] || '#999999'
}

/**
 * 截断文本
 * @param {string} text - 文本
 * @param {number} maxLength - 最大长度
 */
const truncateText = (text, maxLength = 50) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

module.exports = {
  formatDateTime,
  formatDate,
  formatTime,
  formatMoney,
  formatPhone,
  getOrderStatusText,
  getOrderStatusColor,
  truncateText
}
