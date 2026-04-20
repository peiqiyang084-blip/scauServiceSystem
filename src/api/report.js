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

export function getTurnoverStatistics(params) {
  return request({
    url: '/admin/report/turnoverStatistics',
    method: 'get',
    params
  })
}

export function getUserStatistics(params) {
  return request({
    url: '/admin/report/userStatistics',
    method: 'get',
    params
  })
}

export function getOrderStatistics(params) {
  return request({
    url: '/admin/report/ordersStatistics',
    method: 'get',
    params
  })
}

export function getTop10Statistics(params) {
  return request({
    url: '/admin/report/top10',
    method: 'get',
    params
  })
}

export function getRunnerPerformance(params) {
  return request({
    url: '/admin/report/runnerPerformance',
    method: 'get',
    params
  })
}

export function exportBusinessData(params) {
  return request({
    url: '/admin/report/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}