// pages/index/index.js
Page({
  data: {
    noScroll: false
  },

  // 舌诊按钮跳转
  goToCamera() {
    wx.navigateTo({
      url: '/pages/camera/camera'
    });
  },

  // 茶灵耶菜单点击事件
  onChalingyeMenu(e) {
    const { action } = e.detail;
    switch (action) {
      case 'menu':
        wx.navigateTo({ url: '/pages/menu/menu' });
        break;
      case 'constitution':
        wx.navigateTo({ url: '/pages/constitution/constitution' });
        break;
      case 'upload':
        // 触发舌诊拍照（直接调用 goToCamera 方法）
        this.goToCamera();
        break;
      case 'contact':
        wx.makePhoneCall({ phoneNumber: '400-xxx-xxxx' });
        break;
      case 'exchange':
        wx.navigateTo({ url: '/pages/exchange/exchange' });
        break;
      case 'account':
        wx.navigateTo({ url: '/pages/account/account' });
        break;
      default:
        break;
    }
  },

  // 菜单打开时禁止页面滚动
  onShowMenu() {
    this.setData({ noScroll: true });
  },

  // 菜单关闭时恢复页面滚动
  onCloseMenu() {
    this.setData({ noScroll: false });
  },

  // 全局点击关闭菜单（可选）
  onPageClick(e) {
    const chalingye = this.selectComponent('#chalingye');
    if (chalingye && chalingye.closeMenu) {
      chalingye.closeMenu();
    }
  }
});