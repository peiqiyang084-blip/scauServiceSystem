/**
 * 订单列表页面
 */
const orderService = require('../../../services/order.js')

// 分类映射
const categoryMap = {
  1: '快递代取',
  2: '外卖代取',
  3: '校园超市',
  4: '小吃街'
}

Page({
  data: {
    tabs: [
      { label: '全部', value: null },
      { label: '待接单', value: 1 },
      { label: '进行中', value: 2 },
      { label: '已完成', value: 3 },
      { label: '已取消', value: 4 }
    ],
    activeTab: 0,
    activeValue: null,
    orderList: [],
    page: 1,
    pageSize: 10,
    total: 0,
    loading: false,
    finished: false
  },

  onLoad() {
    // 首次加载时获取数据
  },

  onShow() {
    // 每次进入页面时重置并加载
    this.refreshOrders()
  },

  /**
   * 刷新订单列表
   */
  refreshOrders() {
    this.setData({
      page: 1,
      finished: false,
      orderList: []
    })
    this.loadOrders()
  },

  /**
   * 切换标签
   */
  onTabChange(e) {
    const index = e.currentTarget.dataset.index
    const tab = this.data.tabs[index]
    
    // 如果点击的是当前标签，不处理
    if (index === this.data.activeTab) return
    
    this.setData({
      activeTab: index,
      activeValue: tab.value,
      page: 1,
      finished: false,
      orderList: []
    })
    this.loadOrders()
  },

  /**
   * 加载订单列表
   */
  async loadOrders() {
    // 如果正在加载中或已加载完成，不再加载
    if (this.data.loading || this.data.finished) return

    this.setData({ loading: true })

    try {
      const currentPage = this.data.page
      const params = {
        page: currentPage,
        pageSize: this.data.pageSize
      }
      // 只有明确指定了状态才传递 status 参数
      if (this.data.activeValue !== null && this.data.activeValue !== undefined) {
        params.status = this.data.activeValue
      }
      
      const result = await orderService.getHistoryOrders(params)

      // 验证当前页码，防止竞态条件
      if (this.data.page !== currentPage) {
        console.log('页码已变化，忽略本次请求结果')
        return
      }

      const records = result.records || []
      const total = result.total || 0

      // 将 categoryId 转换为 categoryName
      const processedRecords = records.map(item => ({
        ...item,
        categoryName: categoryMap[item.categoryId] || '服务订单'
      }))

      // 第一页直接替换，其他页追加
      const newList = currentPage === 1 ? processedRecords : [...this.data.orderList, ...processedRecords]

      this.setData({
        orderList: newList,
        total: total,
        finished: newList.length >= total,
        page: currentPage + 1,
        loading: false
      })
    } catch (error) {
      console.error('加载订单失败:', error)
      this.setData({ loading: false })
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.refreshOrders().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 上拉加载更多
   */
  onReachBottom() {
    if (!this.data.finished && !this.data.loading) {
      this.loadOrders()
    }
  },

  /**
   * 查看详情
   */
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/order/detail/detail?id=${id}`
    })
  },

  /**
   * 取消订单
   */
  async cancelOrder(e) {
    const id = e.currentTarget.dataset.id

    wx.showModal({
      title: '提示',
      content: '确定要取消该订单吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await orderService.cancelOrder(id, '用户主动取消')
            wx.showToast({
              title: '已取消',
              icon: 'success'
            })
            // 刷新列表
            this.refreshOrders()
          } catch (error) {
            console.error('取消失败:', error)
          }
        }
      }
    })
  }
})
