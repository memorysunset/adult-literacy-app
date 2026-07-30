<template>
  <view class="page">
    <!-- 未绑定状态 -->
    <view v-if="!isBound" class="bind-section">
      <view class="bind-icon">👨‍👩‍👧‍👦</view>
      <view class="bind-title">家人绑定</view>
      <view class="bind-desc">
        绑定家人后，他们可以看到你的学习进度，<br>
        还能给你发鼓励消息
      </view>

      <!-- 我的绑定码 -->
      <view class="card">
        <view class="card-title">我的绑定码</view>
        <view class="bind-code">{{ myBindCode }}</view>
        <view class="bind-code-hint">把这个码告诉家人，让他们输入绑定</view>
        <view class="btn-small" @click="copyCode">复制绑定码</view>
      </view>

      <!-- 输入家人绑定码 -->
      <view class="card">
        <view class="card-title">绑定家人</view>
        <view class="input-row">
          <input
            v-model="familyCode"
            class="code-input"
            type="number"
            maxlength="6"
            placeholder="输入家人的6位绑定码"
          />
          <view class="btn-small primary" @click="bindFamily">绑定</view>
        </view>
      </view>
    </view>

    <!-- 已绑定状态 -->
    <view v-else class="bound-section">
      <view class="card">
        <view class="card-title">已绑定家人</view>
        <view class="family-list">
          <view class="family-item">
            <view class="family-avatar">👤</view>
            <view class="family-info">
              <view class="family-name">{{ familyInfo.name }}</view>
              <view class="family-status">已学习 {{ familyInfo.learnedCount }} 个字</view>
            </view>
          </view>
        </view>
      </view>

      <!-- 鼓励消息 -->
      <view class="card">
        <view class="card-title">发送鼓励</view>
        <view class="encourage-list">
          <view
            v-for="msg in encourageMessages"
            :key="msg"
            class="encourage-item"
            @click="sendEncourage(msg)"
          >{{ msg }}</view>
        </view>
      </view>

      <!-- 解绑 -->
      <view class="unbind-btn" @click="unbind">解除绑定</view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'

const myBindCode = ref(generateCode())
const familyCode = ref('')
const isBound = ref(false)
const familyInfo = ref({
  name: '家人',
  learnedCount: 0
})

const encourageMessages = [
  '加油！你真棒！👍',
  '今天也在学习，太厉害了！💪',
  '坚持就是胜利！🌟',
  '为你骄傲！🎉',
  '继续加油！📖'
]

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

function copyCode() {
  uni.setClipboardData({
    data: myBindCode.value,
    success() {
      uni.showToast({ title: '已复制', icon: 'success' })
    }
  })
}

function bindFamily() {
  if (familyCode.value.length !== 6) {
    uni.showToast({ title: '请输入6位绑定码', icon: 'none' })
    return
  }

  // 模拟绑定成功
  isBound.value = true
  familyInfo.value = {
    name: '家人',
    learnedCount: 0
  }
  uni.showToast({ title: '绑定成功', icon: 'success' })
}

function sendEncourage(msg) {
  uni.showToast({ title: '已发送', icon: 'success' })
}

function unbind() {
  uni.showModal({
    title: '确认解绑',
    content: '确定要解除绑定吗？',
    success(res) {
      if (res.confirm) {
        isBound.value = false
        uni.showToast({ title: '已解绑', icon: 'success' })
      }
    }
  })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
}

.bind-section {
  padding: 40rpx 24rpx;
  text-align: center;
}

.bind-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
}

.bind-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 16rpx;
}

.bind-desc {
  font-size: 28rpx;
  color: #666;
  line-height: 1.8;
  margin-bottom: 40rpx;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 20rpx;
}

.bind-code {
  font-size: 72rpx;
  font-weight: 700;
  color: #FF6B35;
  letter-spacing: 12rpx;
  margin: 20rpx 0;
}

.bind-code-hint {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 20rpx;
}

.btn-small {
  display: inline-block;
  padding: 16rpx 40rpx;
  border-radius: 100rpx;
  font-size: 28rpx;
  background: #F0F0F0;
  color: #666;
}

.btn-small.primary {
  background: #FF6B35;
  color: #FFFFFF;
}

.input-row {
  display: flex;
  gap: 16rpx;
}

.code-input {
  flex: 1;
  height: 80rpx;
  border: 2rpx solid #DDD;
  border-radius: 16rpx;
  padding: 0 24rpx;
  font-size: 32rpx;
  text-align: center;
  letter-spacing: 8rpx;
}

.family-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.family-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: #F8F8F8;
  border-radius: 16rpx;
}

.family-avatar {
  font-size: 48rpx;
  margin-right: 16rpx;
}

.family-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.family-status {
  font-size: 24rpx;
  color: #999;
}

.encourage-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.encourage-item {
  padding: 16rpx 24rpx;
  background: #FFF5F0;
  border-radius: 100rpx;
  font-size: 26rpx;
  color: #FF6B35;
}

.unbind-btn {
  text-align: center;
  padding: 30rpx;
  margin: 40rpx 24rpx;
  color: #FF4444;
  font-size: 28rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
}
</style>
