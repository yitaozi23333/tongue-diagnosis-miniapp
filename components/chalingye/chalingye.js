Component({
  data: {
    // 位置
    menuList: [
      { name: '茶饮菜单', action: 'menu' },
      { name: '我的账号', action: 'account' },
      { name: '上传舌像', action: 'upload' },
      { name: '联系我们', action: 'contact' },
      { name: '兑换专区', action: 'exchange' },
      { name: '体质咨询', action: 'constitution' }
    ],
    showMenu: false,
    lastTapTime: 0,
    posX: 0,
    posY: 0,
    startX: 0,
    startY: 0,
    isDragging: false,
    screenWidth: 0,
    screenHeight: 0,
    compWidth: 0,
    compHeight: 0,
    // 图片
    currentImg: '/images/chalingye/normal1.png',
    animationClass: '',
    currentState: 'idle',
    bubbleText: '',
    // 定时器
    actionTimer: null,
    blinkTimer: null,
    idleTimer: null,
    winkTimer: null,
    // 预加载图片列表
    imgList: [
      '/images/chalingye/normal1.png',
      '/images/chalingye/blink.png',
      '/images/chalingye/wink.png',
      '/images/chalingye/yeah.png',
      '/images/chalingye/thinking.png',
      '/images/chalingye/yawn.png'
    ]
  },

  lifetimes: {
    attached() {
      // 预加载所有图片，避免切换时空白
      this.preloadImages();
      
      const windowInfo = wx.getWindowInfo();
      const screenWidth = windowInfo.windowWidth;
      const screenHeight = windowInfo.windowHeight;
      const rpxToPx = screenWidth / 750;
      const compWidth = 180 * rpxToPx;   // 与 CSS 中宽高一致
      const compHeight = 180 * rpxToPx;
      this.setData({
        screenWidth,
        screenHeight,
        compWidth,
        compHeight,
        posX: screenWidth - compWidth - 200,
        posY: screenHeight - compHeight - 400
      });
      this.startBlinkLoop();
      this.startIdleDetection();
    },
    detached() {
      this.clearAllTimers();
    }
  },

  methods: {
    // 预加载图片
    preloadImages() {
      const imgList = this.data.imgList;
      imgList.forEach(src => {
        wx.getImageInfo({ src });
      });
    },

    // 切换图片（无闪烁优化）
    changeImage(newSrc, withAnimClass = false) {
      // 如果已经是目标图片，不操作
      if (this.data.currentImg === newSrc) return;
      
      // 临时移除动画类，避免冲突
      const oldAnim = this.data.animationClass;
      this.setData({ animationClass: '' });
      
      // 切换图片
      this.setData({ currentImg: newSrc });
      
      // 如果需要恢复动画类，延迟极短时间后添加（确保图片已渲染）
      if (withAnimClass && oldAnim) {
        setTimeout(() => {
          // 只有当前状态仍然匹配才添加动画
          if (this.data.animationClass === '') {
            this.setData({ animationClass: oldAnim });
          }
        }, 20);
      }
    },

    // 眨眼循环
    startBlinkLoop() {
      this.data.blinkTimer = setInterval(() => {
        if (this.data.currentState === 'idle') {
          this.changeImage('/images/chalingye/blink.png', false);
          setTimeout(() => {
            if (this.data.currentState === 'idle') {
              this.changeImage('/images/chalingye/normal1.png', false);
            }
          }, 150);
        }
      }, 3000);
    },

    // 空闲检测
    startIdleDetection() {
      this.resetIdleTimer();
    },
    resetIdleTimer() {
      if (this.data.idleTimer) clearTimeout(this.data.idleTimer);
      this.data.idleTimer = setTimeout(() => {
        if (this.data.currentState === 'idle') {
          this.setState('sleepy', '哈～有点困了', 2000);
        }
      }, 20000);
    },
    onUserAction() {
      this.resetIdleTimer();
    },

    // 状态切换
    setState(state, bubbleText = '', duration = 0) {
      if (this.data.actionTimer) clearTimeout(this.data.actionTimer);
      if (this.data.winkTimer) clearTimeout(this.data.winkTimer);
      
      let imgPath = '';
      let animClass = '';
      switch (state) {
        case 'thinking':
          imgPath = '/images/chalingye/thinking.png';
          animClass = '';
          break;
        case 'happy':
          imgPath = '/images/chalingye/yeah.png';
          animClass = 'jump';
          break;
        case 'sleepy':
          imgPath = '/images/chalingye/yawn.png';
          animClass = 'yawnAnim';
          break;
        default: // idle
          imgPath = '/images/chalingye/normal1.png';
          animClass = '';
          break;
      }
      this.changeImage(imgPath, true);
      this.setData({
        currentState: state,
        animationClass: animClass,
        bubbleText: bubbleText
      });
      if (duration > 0 && state !== 'idle') {
        this.data.actionTimer = setTimeout(() => {
          this.setState('idle');
        }, duration);
      }
      this.triggerEvent('stateChange', { state, bubbleText });
    },
    // 单击处理（用于双击检测）
onSingleTap(e) {
  const now = Date.now();
  const lastTap = this.data.lastTapTime;
  if (lastTap && (now - lastTap) < 300) { // 300ms 内两次点击视为双击
    this.onDoubleTap(e);
    this.setData({ lastTapTime: 0 });
  } else {
    this.setData({ lastTapTime: now });
    // 原有的单击逻辑（如果不需要单击反馈可以去掉）
    this.onUserAction();
    this.setData({
      currentImg: '/images/chalingye/yeah.png',
      animationClass: 'jump',
      bubbleText: ''
    });
    const responses = ['嘿嘿～', '戳我干嘛', '快去看舌头啦', '今天喝茶了吗？'];
    const randomText = responses[Math.floor(Math.random() * responses.length)];
    this.setData({ bubbleText: randomText });
    this.data.winkTimer = setTimeout(() => {
      this.setData({ currentImg: '/images/chalingye/normal1.png', animationClass: '' });
      setTimeout(() => {
        if (this.data.currentState === 'idle') {
          this.setData({ currentImg: '/images/chalingye/normal1.png', animationClass: '', bubbleText: '' });
        }
      }, 200);
    }, 300);
  }
},

// 双击处理
onDoubleTap() {
  if (this.data.showMenu) {
    this.closeMenu();
  } else {
    this.showMenuBubbles();
  }
},

// 菜单项点击
onMenuItemTap(e) {
  const action = e.currentTarget.dataset.action;
  // 关闭菜单
  this.setData({ showMenu: false });
  // 触发父页面事件，由父页面处理具体跳转
  this.triggerEvent('menuAction', { action });
  // 也可以在这里直接处理简单功能，例如：
  // if (action === 'contact') wx.makePhoneCall({ phoneNumber: '123456' });
},
showMenuBubbles() {
  const count = this.data.menuList.length;
  const radius = 130;               // 气泡半径，可调
  const centerX = this.data.compWidth / 2+25;
  const centerY = this.data.compHeight / 2+25;

  const menuItems = this.data.menuList.map((item, idx) => {
    const angle = (idx / count) * Math.PI * 2 - Math.PI / 4;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);
    return {  name: item.name,
      action: item.action,
      x: x,
      y: y,
      delay: idx * 0.05 };
  });

  this.setData({
    showMenu: true,
    menuItems
  });
},
// 外部调用关闭菜单的方法
closeMenu() {
  this.setData({ showMenu: false });
},

    // 点击
    onTap(e) {
      if (this.data.isDragging) return;
      this.onUserAction();
      
      this.changeImage('/images/chalingye/yeah.png', true);
      this.setData({ animationClass: 'jump', bubbleText: '' });
      
      const responses = ['嘿嘿～', '戳我干嘛', '快去看舌头啦', '今天喝茶了吗？'];
      const randomText = responses[Math.floor(Math.random() * responses.length)];
      this.setData({ bubbleText: randomText });
      
      this.data.winkTimer = setTimeout(() => {
        this.changeImage('/images/chalingye/normal1.png', false);
        setTimeout(() => {
          if (this.data.currentState === 'idle') {
            this.changeImage('/images/chalingye/normal1.png', false);
            this.setData({ animationClass: '', bubbleText: '' });
          }
        }, 200);
      }, 300);
      
      this.triggerEvent('tap', {});
    },

    // 拖拽（不变）
    onTouchStart(e) {
      const touch = e.touches[0];
      this.setData({ startX: touch.clientX, startY: touch.clientY, isDragging: true });
    },
    onTouchMove(e) {
      if (!this.data.isDragging) return;
      const touch = e.touches[0];
      const dx = touch.clientX - this.data.startX;
      const dy = touch.clientY - this.data.startY;
      let newX = this.data.posX + dx;
      let newY = this.data.posY + dy;
      const { screenWidth, screenHeight, compWidth, compHeight } = this.data;
      newX = Math.min(Math.max(newX, 0), screenWidth - compWidth);
      newY = Math.min(Math.max(newY, 0), screenHeight - compHeight);
      this.setData({
        posX: newX, posY: newY,
        startX: touch.clientX, startY: touch.clientY
      });
    },
    onTouchEnd() {
      this.setData({ isDragging: false });
    },

    showBubble(text, duration = 2000) {
      this.setData({ bubbleText: text });
      setTimeout(() => {
        if (this.data.bubbleText === text) this.setData({ bubbleText: '' });
      }, duration);
    },

    clearAllTimers() {
      if (this.data.blinkTimer) clearInterval(this.data.blinkTimer);
      if (this.data.actionTimer) clearTimeout(this.data.actionTimer);
      if (this.data.idleTimer) clearTimeout(this.data.idleTimer);
      if (this.data.winkTimer) clearTimeout(this.data.winkTimer);
    }
  }
});
