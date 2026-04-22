/**
 * 创建订单页面
 */
const orderService = require('../../../services/order.js')
const addressService = require('../../../services/address.js')

Page({
  data: {
    categoryId: null,
    formData: {
      orderNo: '',
      serviceFee: '',
      contactName: '',
      phone: '',
      dormitoryAddress: '',
      pickupLocation: '',
      remark: '',
      description: ''
    },
    defaultAddress: null
  },

  onLoad(options) {
    this.setData({ categoryId: options.categoryId })
    this.loadDefaultAddress()
  },

  /**
   * 加载默认地址
   */
  async loadDefaultAddress() {
    try {
      const address = await addressService.getDefaultAddress()
      this.setData({
        defaultAddress: address,
        'formData.contactName': address.consignee,
        'formData.phone': address.phone,
        'formData.dormitoryAddress': `${address.provinceName}${address.cityName}${address.districtName}${address.detail}`
      })
    } catch (error) {
      console.log('未设置默认地址')
    }
  },

  /**
   * 表单输入
   */
  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`formData.${field}`]: e.detail.value
    })
  },

  /**
   * 选择地址
   */
  chooseAddress() {
    wx.navigateTo({
      url: '/pages/address/list/list?select=true'
    })
  },

  /**
   * 提交订单
   */
  async submitOrder() {
    const { formData, categoryId } = this.data

    // 表单验证
    if (!formData.contactName || !formData.phone || !formData.dormitoryAddress || !formData.pickupLocation) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      })
      return
    }

    try {
      await orderService.createOrder({
        ...formData,
        categoryId
      })

      wx.showToast({
        title: '下单成功',
        icon: 'success'
      })

      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (error) {
      console.error('下单失败:', error)
    }
  }
})
