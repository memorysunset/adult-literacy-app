<template>
  <view class="page">
    <!-- 欢迎区 -->
    <view class="welcome-section">
      <view class="greeting">{{ greeting }}</view>
      <view class="subtitle">每天学几个字，生活更方便</view>
    </view>

    <!-- 快捷入口 -->
    <view class="quick-actions">
      <view v-if="!isAssessed" class="action-card assess-card" @click="goToAssess">
        <view class="action-icon">📝</view>
        <view class="action-text">
          <view class="action-title">测一测</view>
          <view class="action-desc">看看你认识多少字</view>
        </view>
      </view>
      <view v-else class="action-card review-card" @click="goToReview">
        <view class="action-icon">📖</view>
        <view class="action-text">
          <view class="action-title">今日复习</view>
          <view class="action-desc">{{ reviewDueCount }} 个字需要复习</view>
        </view>
      </view>
      <view class="action-card ocr-card" @click="goToOCR">
        <view class="action-icon">📷</view>
        <view class="action-text">
          <view class="action-title">拍照识字</view>
          <view class="action-desc">对着字拍一拍</view>
        </view>
      </view>
    </view>

    <!-- 学习进度 -->
    <view v-if="isAssessed" class="progress-section card">
      <view class="section-title">学习进度</view>
      <view class="progress-stats">
        <view class="stat-item">
          <view class="stat-value">{{ learnedCount }}</view>
          <view class="stat-label">已学</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ totalChars }}</view>
          <view class="stat-label">总共</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ studyDays }}</view>
          <view class="stat-label">天数</view>
        </view>
      </view>
    </view>

    <!-- 场景列表 -->
    <view class="scene-section">
      <view class="section-title">选择场景学习</view>
      <scene-card
        v-for="scene in scenes"
        :key="scene.id"
        :scene="scene"
        :learned-count="getSceneLearnedCount(scene.id)"
        :total-count="getSceneTotalCount(scene.id)"
        @click="goToScene(scene.id)"
      />
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { getAllScenes } from '../../data/scenes.js'
import { getCharsByScene, getAllChars } from '../../data/chars.js'
import { getTodayReviewList } from '../../utils/spacedRepetition.js'
import SceneCard from '../../components/scene-card/scene-card.vue'

const store = useStore()
const scenes = ref(getAllScenes())

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，早点休息'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const isAssessed = computed(() => store.getters.isAssessed)
const learnedCount = computed(() => store.getters.learnedCount)
const reviewDueCount = computed(() => store.getters.reviewDueCount)
const studyDays = computed(() => store.state.totalStudyDays)
const totalChars = computed(() => getAllChars().length)

function getSceneLearnedCount(sceneId) {
  const chars = getCharsByScene(sceneId)
  const learned = store.state.learnedChars
  return chars.filter(c => learned.some(l => l.id === c.id)).length
}

function getSceneTotalCount(sceneId) {
  return getCharsByScene(sceneId).length
}

function goToAssess() {
  uni.navigateTo({ url: '/pages/assess/assess' })
}

function goToReview() {
  uni.switchTab({ url: '/pages/review/review' })
}

function goToOCR() {
  uni.navigateTo({ url: '/pages/ocr/ocr' })
}

function goToScene(sceneId) {
  uni.navigateTo({ url: `/pages/scene/scene?id=${sceneId}` })
}

onMounted(() => {
  store.dispatch('loadProgress')
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
  padding-bottom: 120rpx;
}

.welcome-section {
  background: linear-gradient(135deg, #FF6B35, #FF8F65);
  padding: 60rpx 40rpx 80rpx;
  color: #FFFFFF;
}

.greeting {
  font-size: 52rpx;
  font-weight: 700;
  margin-bottom: 12rpx;
}

.subtitle {
  font-size: 30rpx;
  opacity: 0.9;
}

.quick-actions {
  display: flex;
  gap: 20rpx;
  padding: 0 24rpx;
  margin-top: -40rpx;
}

.action-card {
  flex: 1;
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 28rpx 20rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.action-icon {
  font-size: 48rpx;
  margin-bottom: 12rpx;
}

.action-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 6rpx;
}

.action-desc {
  font-size: 22rpx;
  color: #999;
}

.progress-section {
  margin: 30rpx 24rpx;
}

.section-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 24rpx;
}

.progress-stats {
  display: flex;
  justify-content: space-around;
  text-align: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 52rpx;
  font-weight: 700;
  color: #FF6B35;
}

.stat-label {
  font-size: 26rpx;
  color: #999;
  margin-top: 8rpx;
}

.scene-section {
  padding: 0 0 40rpx;
}

.scene-section .section-title {
  padding: 0 24rpx;
}
</style>
