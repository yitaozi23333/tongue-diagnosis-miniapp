// pages/camera/camera.js
Page({
  data: {
    imageUrl: ''
  },

  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['camera', 'album'],
      success: (res) => {
        this.setData({ imageUrl: res.tempFilePaths[0] })
      }
    })
  },

  analyzeTongue() {
    if (!this.data.imageUrl) return
    wx.navigateTo({
      url: `/pages/result/result?image=${encodeURIComponent(this.data.imageUrl)}`
    })
  }
})