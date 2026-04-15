import request from './request'

export const reportApi = {
  turnover(begin, end) {
    return request.get('/admin/report/turnoverStatistics', { params: { begin, end } })
  },
  user(begin, end) {
    return request.get('/admin/report/userStatistics', { params: { begin, end } })
  },
  orders(begin, end) {
    return request.get('/admin/report/ordersStatistics', { params: { begin, end } })
  },
  top10(begin, end) {
    return request.get('/admin/report/top10', { params: { begin, end } })
  }
}
