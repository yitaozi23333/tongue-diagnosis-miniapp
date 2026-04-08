// pages/result/result.js
Page({
  data: {
    imagePath: ''
  },

  onLoad(options) {
    if (options.image) {
      this.setData({ imagePath: decodeURIComponent(options.image) })
      // 这里可以调用图片分析 API，暂时用模拟数据
    }
  },

  goToCamera() {
    wx.redirectTo({ url: '/pages/camera/camera' })
  }
})