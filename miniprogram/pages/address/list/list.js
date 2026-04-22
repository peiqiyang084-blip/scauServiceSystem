/**
 * 地址列表页面
 */
const addressService = require('../../../services/address.js')

Page({
  data: {
    addressList: [],
    loading: false,
    mode: 'list',
    selectedAddress: null
  },

  onLoad(options) {
    if (options.select === 'true') {
      this.setData({ mode: 'select' })
      wx.setNavigationBarTitle({ title: '选择收货地址' })
    }
    this.loadAddressList()
  },

  onShow() {
    this.loadAddressList()
  },

  onPullDownRefresh() {
    this.loadAddressList().finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 加载地址列表
   */
  async loadAddressList() {
    this.setData({ loading: true })

    try {
      const list = await addressService.getAddressList()
      this.setData({
        addressList: list || [],
        loading: false
      })
    } catch (err) {
      console.error('加载地址列表失败:', err)
      this.setData({ loading: false })
    }
  },

  /**
   * 选择地址（长按弹出菜单）
   */
  onSelectAddress(e) {
    const address = e.currentTarget.dataset.address
    if (this.data.mode === 'select') {
      // 选择模式：直接选中返回
      const pages = getCurrentPages()
      const prevPage = pages[pages.length - 2]
      if (prevPage && prevPage.selectAddress) {
        prevPage.selectAddress(address)
      }
      wx.navigateBack()
    } else {
      // 非选择模式：弹出操作菜单
      this.setData({ selectedAddress: address })
    }
  },

  /**
   * 关闭菜单
   */
  onCloseMenu() {
    this.setData({ selectedAddress: null })
  },

  /**
   * 添加地址
   */
  onAddAddress() {
    wx.navigateTo({
      url: '/pages/address/edit/edit'
    })
  },

  /**
   * 编辑地址
   */
  onEditAddress(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ selectedAddress: null })
    wx.navigateTo({
      url: `/pages/address/edit/edit?id=${id}`
    })
  },

  /**
   * 设置默认地址
   */
  async onSetDefault(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ selectedAddress: null })
    try {
      await addressService.setDefaultAddress(id)
      wx.showToast({
        title: '设置成功',
        icon: 'success'
      })
      this.loadAddressList()
    } catch (err) {
      console.error('设置默认地址失败:', err)
    }
  },

  /**
   * 删除地址
   */
  onDeleteAddress(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ selectedAddress: null })
    wx.showModal({
      title: '提示',
      content: '确定要删除该地址吗？',
      confirmText: '删除',
      confirmColor: '#ff4d4f',
      success: async (res) => {
        if (res.confirm) {
          try {
            await addressService.deleteAddress(id)
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            })
            this.loadAddressList()
          } catch (err) {
            console.error('删除地址失败:', err)
          }
        }
      }
    })
  }
})
