/**
 * 地址编辑页面
 */
const addressService = require('../../../services/address.js')

Page({
  data: {
    addressId: null,
    isEdit: false,
    submitting: false,
    canSubmit: false,
    showRegionPopup: false,
    regionColumns: [
      [{ name: '广东省' }],
      [{ name: '广州市' }],
      [{ name: '天河区' }]
    ],
    regionIndex: [0, 0, 0],
    formData: {
      consignee: '',
      phone: '',
      sex: '1',
      provinceCode: '',
      provinceName: '',
      cityCode: '',
      cityName: '',
      districtCode: '',
      districtName: '',
      detail: '',
      label: '',
      isDefault: 0
    },
    labelOptions: ['家', '公司', '学校', '其他']
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        addressId: parseInt(options.id),
        isEdit: true
      })
      wx.setNavigationBarTitle({ title: '编辑地址' })
      this.loadAddressDetail()
    } else {
      wx.setNavigationBarTitle({ title: '新增地址' })
    }
    this.updateCanSubmit()
  },

  /**
   * 加载地址详情
   */
  async loadAddressDetail() {
    try {
      const detail = await addressService.getAddressDetail(this.data.addressId)
      this.setData({ formData: detail })
      this.updateCanSubmit()
    } catch (err) {
      console.error('加载地址详情失败:', err)
    }
  },

  /**
   * 字段变化
   */
  onFieldChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`formData.${field}`]: e.detail.value
    })
    this.updateCanSubmit()
  },

  /**
   * 更新提交按钮状态
   */
  updateCanSubmit() {
    const { formData } = this.data
    const canSubmit = formData.consignee && formData.phone && /^1[3-9]\d{9}$/.test(formData.phone) && formData.detail
    this.setData({ canSubmit })
  },

  /**
   * 性别选择
   */
  onSexChange(e) {
    const sex = e.currentTarget.dataset.sex
    this.setData({
      'formData.sex': sex
    })
  },

  /**
   * 选择标签
   */
  onSelectLabel(e) {
    const label = e.currentTarget.dataset.label
    this.setData({
      'formData.label': this.data.formData.label === label ? '' : label
    })
  },

  /**
   * 默认地址切换
   */
  onDefaultChange(e) {
    this.setData({
      'formData.isDefault': e.detail.value ? 1 : 0
    })
  },

  /**
   * 选择地区
   */
  onSelectRegion() {
    this.setData({ showRegionPopup: true })
  },

  /**
   * 关闭地区选择
   */
  onCloseRegion() {
    this.setData({ showRegionPopup: false })
  },

  /**
   * 地区变化
   */
  onRegionChange(e) {
    this.setData({
      regionIndex: e.detail.value
    })
  },

  /**
   * 确认地区选择
   */
  onRegionConfirm() {
    const { regionIndex, regionColumns } = this.data
    const province = regionColumns[0][regionIndex[0]]
    const city = regionColumns[1][regionIndex[1]]
    const district = regionColumns[2][regionIndex[2]]

    this.setData({
      'formData.provinceName': province.name,
      'formData.cityName': city.name,
      'formData.districtName': district.name,
      showRegionPopup: false
    })
    this.updateCanSubmit()
  },

  /**
   * 验证表单
   */
  validateForm() {
    const { formData } = this.data

    if (!formData.consignee) {
      wx.showToast({ title: '请输入收货人', icon: 'none' })
      return false
    }
    if (!formData.phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return false
    }
    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return false
    }
    if (!formData.detail) {
      wx.showToast({ title: '请输入详细地址', icon: 'none' })
      return false
    }

    return true
  },

  /**
   * 提交表单
   */
  async onSubmit() {
    if (!this.validateForm()) return

    this.setData({ submitting: true })

    try {
      const { formData, isEdit, addressId } = this.data

      if (isEdit) {
        await addressService.updateAddress({
          ...formData,
          id: addressId
        })
      } else {
        await addressService.addAddress(formData)
      }

      wx.showToast({
        title: '保存成功',
        icon: 'success'
      })

      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (err) {
      console.error('保存地址失败:', err)
    } finally {
      this.setData({ submitting: false })
    }
  },

  /**
   * 删除地址
   */
  onDelete() {
    wx.showModal({
      title: '提示',
      content: '确定要删除该地址吗？',
      confirmText: '删除',
      confirmColor: '#ff4d4f',
      success: async (res) => {
        if (res.confirm) {
          try {
            await addressService.deleteAddress(this.data.addressId)
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            })
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
          } catch (err) {
            console.error('删除地址失败:', err)
          }
        }
      }
    })
  }
})
