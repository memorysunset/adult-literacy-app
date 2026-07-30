<script>
export default {
  onLaunch() {
    // #ifdef MP-WEIXIN
    try {
      if (wx.cloud) {
        const envId = 'your-env-id'
        // 只有配置了真实环境ID才初始化
        if (envId && envId !== 'your-env-id') {
          wx.cloud.init({
            env: envId,
            traceUser: true
          })
        }
      }
    } catch (err) {
      console.error('云开发初始化失败:', err)
    }
    // #endif

    // 加载本地学习进度
    try {
      this.$store && this.$store.dispatch('loadProgress')
    } catch (err) {
      console.error('加载进度失败:', err)
    }

    // 检查是否首次使用
    const hasSeenTutorial = uni.getStorageSync('has_seen_tutorial')
    if (!hasSeenTutorial) {
      uni.reLaunch({ url: '/pages/tutorial/tutorial' })
    }
  }
}
</script>

<style>
/* 全局样式 - 适老化设计 */
page {
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  background-color: #F5F5F5;
  font-size: 32rpx;
  color: #333333;
  line-height: 1.6;
}

/* 大按钮样式 */
.btn-large {
  width: 90%;
  height: 110rpx;
  line-height: 110rpx;
  text-align: center;
  font-size: 40rpx;
  font-weight: 600;
  border-radius: 55rpx;
  margin: 20rpx auto;
}

.btn-primary {
  background: linear-gradient(135deg, #FF6B35, #FF8F65);
  color: #FFFFFF;
  box-shadow: 0 8rpx 20rpx rgba(255, 107, 53, 0.3);
}

.btn-secondary {
  background: #FFFFFF;
  color: #FF6B35;
  border: 3rpx solid #FF6B35;
}

/* 卡片样式 */
.card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin: 20rpx 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

/* 大字体 */
.text-xl {
  font-size: 48rpx;
}

.text-lg {
  font-size: 40rpx;
}

.text-md {
  font-size: 36rpx;
}

.text-sm {
  font-size: 28rpx;
}

/* 安全区域 */
.safe-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
