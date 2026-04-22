/**
 * 订单详情页面
 */
const orderService = require('../../../services/order.js')
const { formatDateTime } = require('../../../utils/format.js')

Page({
  data: {
    id: null,
    orderDetail: null,
    loading: true
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ id: parseInt(options.id) })
      this.loadOrderDetail()
    }
  },

  /**
   * 加载订单详情
   */
  async loadOrderDetail() {
    this.setData({ loading: true })
    
    try {
      const detail = await orderService.getOrderDetail(this.data.id)
      // 处理时间格式化
      if (detail.updateTime) {
        detail.updateTime = formatDateTime(detail.updateTime)
      }
      if (detail.createTime) {
        detail.createTime = formatDateTime(detail.createTime)
      }
      this.setData({
        orderDetail: detail,
        loading: false
      })
    } catch (error) {
      console.error('加载订单详情失败:', error)
      this.setData({ loading: false })
    }
  },

  /**
   * 拨打电话
   */
  onCallPhone() {
    const phone = this.data.orderDetail.phone
    if (phone) {
      wx.makePhoneCall({
        phoneNumber: phone,
        fail: () => {
          wx.showToast({ title: '拨打电话失败', icon: 'none' })
        }
      })
    }
  },

  /**
   * 取消订单
   */
  async onCancelOrder() {
    wx.showModal({
      title: '提示',
      content: '确定要取消该订单吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await orderService.cancelOrder(this.data.id, '用户主动取消')
            wx.showToast({
              title: '已取消',
              icon: 'success'
            })
            this.loadOrderDetail()
          } catch (error) {
            console.error('取消失败:', error)
          }
        }
      }
    })
  }
})
