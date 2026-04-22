/**
 * 订单列表页面
 */
const orderService = require('../../../services/order.js')

Page({
  data: {
    tabs: [
      { label: '全部', value: null },
      { label: '待接单', value: 0 },
      { label: '进行中', value: 1 },
      { label: '已完成', value: 2 },
      { label: '已取消', value: 3 }
    ],
    activeTab: 0,
    orderList: [],
    page: 1,
    pageSize: 10,
    total: 0,
    loading: false,
    finished: false
  },

  onShow() {
    this.loadOrders()
  },

  /**
   * 切换标签
   */
  onTabChange(e) {
    const index = e.currentTarget.dataset.index
    this.setData({
      activeTab: index,
      page: 1,
      finished: false
    })
    this.loadOrders()
  },

  /**
   * 加载订单列表
   */
  async loadOrders() {
    if (this.data.loading || this.data.finished) return

    this.setData({ loading: true })

    try {
      const tab = this.data.tabs[this.data.activeTab]
      const result = await orderService.getHistoryOrders({
        status: tab.value,
        page: this.data.page,
        pageSize: this.data.pageSize
      })

      const newList = this.data.page === 1
        ? result.records
        : [...this.data.orderList, ...result.records]

      this.setData({
        orderList: newList,
        total: result.total,
        finished: newList.length >= result.total,
        page: this.data.page + 1
      })
    } catch (error) {
      console.error('加载订单失败:', error)
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({ page: 1, finished: false })
    this.loadOrders().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 上拉加载更多
   */
  onReachBottom() {
    this.loadOrders()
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
            this.setData({ page: 1, finished: false })
            this.loadOrders()
          } catch (error) {
            console.error('取消失败:', error)
          }
        }
      }
    })
  }
})
