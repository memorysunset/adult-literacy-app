<template>
  <view class="page">
    <!-- 统计卡片 -->
    <view class="stats-card card">
      <view class="stats-grid">
        <view class="stat-item">
          <view class="stat-value">{{ learnedCount }}</view>
          <view class="stat-label">已学字数</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ studyDays }}</view>
          <view class="stat-label">学习天数</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ reviewDueCount }}</view>
          <view class="stat-label">待复习</view>
        </view>
      </view>
    </view>

    <!-- 成就 -->
    <view class="card">
      <view class="section-title">学习成就</view>
      <view class="achievement-list">
        <view
          v-for="ach in achievements"
          :key="ach.id"
          class="achievement-item"
          :class="{ unlocked: learnedCount >= ach.target }"
        >
          <view class="ach-icon">{{ ach.icon }}</view>
          <view class="ach-info">
            <view class="ach-name">{{ ach.name }}</view>
            <view class="ach-desc">{{ ach.desc }}</view>
          </view>
          <view v-if="learnedCount >= ach.target" class="ach-check">✓</view>
        </view>
      </view>
    </view>

    <!-- 各场景进度 -->
    <view class="card">
      <view class="section-title">场景进度</view>
      <view v-for="scene in scenes" :key="scene.id" class="scene-progress-item">
        <view class="scene-name">{{ scene.icon }} {{ scene.name }}</view>
        <progress-bar
          :value="getSceneProgress(scene.id)"
          :max="27"
          :color="scene.color"
        />
      </view>
    </view>

    <!-- 功能入口 -->
    <view class="card">
      <view class="menu-item" @click="goToMemory">
        <text>🧠</text>
        <text class="menu-text">助记练习</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToFamily">
        <text>👨‍👩‍👧‍👦</text>
        <text class="menu-text">家人绑定</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToOCR">
        <text>📷</text>
        <text class="menu-text">拍照识字</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToSettings">
        <text>⚙️</text>
        <text class="menu-text">设置</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 重置 -->
    <view class="reset-btn" @click="resetProgress">重置学习进度</view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { getAllScenes } from '../../data/scenes.js'
import { getCharsByScene } from '../../data/chars.js'
import ProgressBar from '../../components/progress-bar/progress-bar.vue'

const store = useStore()
const scenes = getAllScenes()

const learnedCount = computed(() => store.getters.learnedCount)
const studyDays = computed(() => store.state.totalStudyDays)
const reviewDueCount = computed(() => store.getters.reviewDueCount)

const achievements = [
  { id: 1, icon: '🌱', name: '起步', desc: '学会第1个字', target: 1 },
  { id: 2, icon: '🌿', name: '小有进步', desc: '学会10个字', target: 10 },
  { id: 3, icon: '🌳', name: '初见成效', desc: '学会50个字', target: 50 },
  { id: 4, icon: '🎓', name: '识字达人', desc: '学会100个字', target: 100 },
  { id: 5, icon: '🏆', name: '识字高手', desc: '学会200个字', target: 200 },
  { id: 6, icon: '👑', name: '识字大师', desc: '学会500个字', target: 500 }
]

function getSceneProgress(sceneId) {
  const chars = getCharsByScene(sceneId)
  const learned = store.state.learnedChars
  return chars.filter(c => learned.some(l => l.id === c.id)).length
}

function goToMemory() {
  uni.navigateTo({ url: '/pages/memory/memory' })
}

function goToFamily() {
  uni.navigateTo({ url: '/pages/family/family' })
}

function goToOCR() {
  uni.navigateTo({ url: '/pages/ocr/ocr' })
}

function goToSettings() {
  uni.navigateTo({ url: '/pages/settings/settings' })
}

function resetProgress() {
  uni.showModal({
    title: '确认重置',
    content: '确定要重置所有学习进度吗？这个操作不能撤销。',
    success(res) {
      if (res.confirm) {
        store.dispatch('resetProgress')
        uni.showToast({ title: '已重置', icon: 'success' })
      }
    }
  })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
  padding-bottom: 120rpx;
}

.stats-card {
  margin: 24rpx;
  background: linear-gradient(135deg, #FF6B35, #FF8F65);
  color: #FFFFFF;
}

.stats-grid {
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
  font-size: 56rpx;
  font-weight: 700;
}

.stat-label {
  font-size: 26rpx;
  opacity: 0.9;
  margin-top: 8rpx;
}

.section-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 20rpx;
}

.achievement-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.achievement-item {
  display: flex;
  align-items: center;
  padding: 16rpx;
  border-radius: 12rpx;
  background: #F8F8F8;
  opacity: 0.5;
}

.achievement-item.unlocked {
  opacity: 1;
  background: #FFF8E1;
}

.ach-icon {
  font-size: 40rpx;
  margin-right: 16rpx;
}

.ach-info {
  flex: 1;
}

.ach-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.ach-desc {
  font-size: 24rpx;
  color: #999;
}

.ach-check {
  color: #4CAF50;
  font-size: 32rpx;
  font-weight: 700;
}

.scene-progress-item {
  margin-bottom: 20rpx;
}

.scene-name {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
  font-size: 34rpx;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-text {
  flex: 1;
  margin-left: 16rpx;
  color: #333;
}

.menu-arrow {
  color: #CCC;
  font-size: 40rpx;
}

.reset-btn {
  text-align: center;
  padding: 30rpx;
  margin: 40rpx 24rpx;
  color: #FF4444;
  font-size: 30rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
}
</style>
