/**
 * 创建订单页面
 */
const orderService = require('../../../services/order.js')
const addressService = require('../../../services/address.js')

Page({
  data: {
    categoryId: null,
    categoryName: '',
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
    this.setData({ 
      categoryId: options.categoryId,
      categoryName: options.name || '代取服务'
    })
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
   * 接收选择的地址（从地址列表页回调）
   */
  selectAddress(address) {
    this.setData({
      defaultAddress: address,
      'formData.contactName': address.consignee,
      'formData.phone': address.phone,
      'formData.dormitoryAddress': `${address.provinceName}${address.cityName}${address.districtName}${address.detail}`
    })
  },

  /**
   * 提交订单（跳转到支付页面）
   */
  submitOrder() {
    const { formData, categoryId, categoryName } = this.data

    // 表单验证
    if (!formData.contactName) {
      wx.showToast({ title: '请填写联系人', icon: 'none' })
      return
    }
    if (!formData.phone) {
      wx.showToast({ title: '请填写联系电话', icon: 'none' })
      return
    }
    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      wx.showToast({ title: '手机号格式不正确', icon: 'none' })
      return
    }
    if (!formData.pickupLocation) {
      wx.showToast({ title: '请填写取货地点', icon: 'none' })
      return
    }
    if (!formData.dormitoryAddress) {
      wx.showToast({ title: '请填写收货地址', icon: 'none' })
      return
    }
    if (!formData.serviceFee) {
      wx.showToast({ title: '请填写服务费用', icon: 'none' })
      return
    }

    // 保存订单信息到本地存储，跳转到支付页面
    const orderData = {
      ...formData,
      categoryId: parseInt(categoryId),
      categoryName: categoryName
    }

    wx.setStorageSync('pendingOrder', orderData)

    // 跳转到支付页面
    wx.navigateTo({
      url: '/pages/order/payment/payment'
    })
  }
})
