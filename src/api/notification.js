import request from '@/utils/request'

/**
 * 获取通知列表
 */
export function getNotifications(params) {
  return request({
    url: '/admin/notification/list',
    method: 'get',
    params
  })
}

/**
 * 标记单个通知为已读
 */
export function markAsRead(id) {
  return request({
    url: `/admin/notification/read/${id}`,
    method: 'put'
  })
}

/**
 * 全部标记为已读
 */
export function markAllAsRead() {
  return request({
    url: '/admin/notification/readAll',
    method: 'put'
  })
}

/**
 * 获取未读通知数量
 */
export function getUnreadCount() {
  return request({
    url: '/admin/notification/unreadCount',
    method: 'get'
  })
}

/**
 * 删除通知
 */
export function deleteNotification(id) {
  return request({
    url: `/admin/notification/${id}`,
    method: 'delete'
  })
}