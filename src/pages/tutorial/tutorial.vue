<template>
  <view class="page">
    <swiper
      class="swiper"
      :indicator-dots="true"
      :autoplay="false"
      :current="currentSlide"
      indicator-color="rgba(255,255,255,0.4)"
      indicator-active-color="#FFFFFF"
      @change="onSlideChange"
    >
      <!-- 第1页：欢迎 -->
      <swiper-item>
        <view class="slide slide-1">
          <view class="slide-icon">📖</view>
          <view class="slide-title">欢迎来到识字学堂</view>
          <view class="slide-desc">
            这是一个帮助你学习常用汉字的小程序。<br>
            每天学几个字，生活更方便！
          </view>
        </view>
      </swiper-item>

      <!-- 第2页：场景学习 -->
      <swiper-item>
        <view class="slide slide-2">
          <view class="slide-icon">🏥</view>
          <view class="slide-title">生活场景学习</view>
          <view class="slide-desc">
            按照生活场景学字：<br>
            看病、坐车、买东西……<br>
            学的都是生活中用得上的字
          </view>
        </view>
      </swiper-item>

      <!-- 第3页：听读音 -->
      <swiper-item>
        <view class="slide slide-3">
          <view class="slide-icon">🔊</view>
          <view class="slide-title">听读音</view>
          <view class="slide-desc">
            每个字都有读音，点一下就能听。<br>
            边听边看，记得更牢
          </view>
        </view>
      </swiper-item>

      <!-- 第4页：练写字 -->
      <swiper-item>
        <view class="slide slide-4">
          <view class="slide-icon">✏️</view>
          <view class="slide-title">手写练习</view>
          <view class="slide-desc">
            在田字格里练写字，<br>
            有参考字可以对照，<br>
            写几遍就记住了
          </view>
        </view>
      </swiper-item>

      <!-- 第5页：开始 -->
      <swiper-item>
        <view class="slide slide-5">
          <view class="slide-icon">🎯</view>
          <view class="slide-title">准备好了吗？</view>
          <view class="slide-desc">
            先测一测你认识多少字，<br>
            然后开始学习吧！
          </view>
          <view class="btn-large btn-start" @click="startAssess">开始测试</view>
          <view class="skip-btn" @click="skip">跳过，直接开始</view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const currentSlide = ref(0)

function onSlideChange(e) {
  currentSlide.value = e.detail.current
}

function startAssess() {
  uni.setStorageSync('has_seen_tutorial', true)
  uni.reLaunch({ url: '/pages/assess/assess' })
}

function skip() {
  uni.setStorageSync('has_seen_tutorial', true)
  uni.switchTab({ url: '/pages/index/index' })
}
</script>

<style scoped>
.page {
  height: 100vh;
}

.swiper {
  height: 100vh;
}

.slide {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx;
  color: #FFFFFF;
}

.slide-1 { background: linear-gradient(135deg, #FF6B35, #FF8F65); }
.slide-2 { background: linear-gradient(135deg, #4ECDC4, #44B09E); }
.slide-3 { background: linear-gradient(135deg, #45B7D1, #2196F3); }
.slide-4 { background: linear-gradient(135deg, #96CEB4, #66BB6A); }
.slide-5 { background: linear-gradient(135deg, #FF6B35, #E91E63); }

.slide-icon {
  font-size: 120rpx;
  margin-bottom: 40rpx;
}

.slide-title {
  font-size: 48rpx;
  font-weight: 700;
  margin-bottom: 30rpx;
}

.slide-desc {
  font-size: 32rpx;
  text-align: center;
  line-height: 1.8;
  opacity: 0.95;
}

.btn-start {
  margin-top: 60rpx;
  background: #FFFFFF;
  color: #FF6B35;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.15);
}

.skip-btn {
  margin-top: 30rpx;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: underline;
}
</style>
