/**
 * 支付页面
 */
const orderService = require('../../../services/order.js')

Page({
  data: {
    loading: false,
    orderInfo: {
      categoryName: '',
      categoryId: null,
      serviceFee: 0,
      pickupLocation: '',
      dormitoryAddress: '',
      remark: '',
      contactName: '',
      phone: '',
      description: '',
      orderNo: ''
    }
  },

  onLoad(options) {
    // 从本地存储获取待支付订单信息
    const orderData = wx.getStorageSync('pendingOrder')
    
    if (!orderData) {
      wx.showToast({
        title: '订单信息丢失',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    this.setData({
      orderInfo: orderData
    })
  },

  /**
   * 处理支付操作
   */
  async handlePayment() {
    if (this.data.loading) return

    this.setData({ loading: true })

    try {
      // 模拟支付延迟
      await this.simulatePayment()
      
      // 调用后端创建订单接口
      await this.createOrder()
      
      // 清除临时订单数据
      wx.removeStorageSync('pendingOrder')

      // 显示支付成功提示
      wx.showModal({
        title: '支付成功',
        content: '订单已提交，等待跑腿员接单',
        showCancel: false,
        success: () => {
          // 跳转到订单列表页
          wx.switchTab({
            url: '/pages/order/list/list'
          })
        }
      })
    } catch (error) {
      console.error('支付失败:', error)
      wx.showToast({
        title: error.message || '支付失败，请重试',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 模拟支付过程
   */
  simulatePayment() {
    return new Promise((resolve) => {
      wx.showLoading({
        title: '支付中...'
      })
      
      // 模拟支付延迟1.5秒
      setTimeout(() => {
        wx.hideLoading()
        resolve()
      }, 1500)
    })
  },

  /**
   * 调用后端接口创建订单
   */
  async createOrder() {
    const { orderInfo } = this.data

    try {
      const result = await orderService.createOrder({
        categoryId: orderInfo.categoryId,
        serviceFee: orderInfo.serviceFee,
        contactName: orderInfo.contactName,
        phone: orderInfo.phone,
        dormitoryAddress: orderInfo.dormitoryAddress,
        pickupLocation: orderInfo.pickupLocation,
        remark: orderInfo.remark || '',
        description: orderInfo.description || '',
        orderNo: orderInfo.orderNo || ''
      })

      console.log('订单创建成功:', result)
      return result
    } catch (error) {
      console.error('订单创建失败:', error)
      throw new Error('订单创建失败')
    }
  }
})
