<template>
  <view class="page">
    <!-- 场景头部 -->
    <view class="scene-header" :style="{ background: scene?.color || '#FF6B35' }">
      <view class="scene-icon">{{ scene?.icon }}</view>
      <view class="scene-name">{{ scene?.name }}</view>
      <view class="scene-desc">{{ scene?.description }}</view>
      <view class="scene-progress-info">
        已学 {{ learnedCount }} / {{ totalCount }}
      </view>
    </view>

    <!-- 字列表 -->
    <view class="char-list">
      <view
        v-for="char in chars"
        :key="char.id"
        class="char-item"
        :class="{ learned: isLearned(char.id) }"
        @click="goToLearn(char)"
      >
        <view class="char-text">{{ char.char }}</view>
        <view class="char-pinyin">{{ char.pinyin }}</view>
        <view v-if="isLearned(char.id)" class="learned-mark">✓</view>
      </view>
    </view>

    <!-- 开始学习按钮 -->
    <view class="bottom-bar safe-bottom">
      <view class="btn-large btn-primary" @click="startLearn">
        {{ firstUnlearned ? '开始学习' : '全部学完啦！' }}
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { getCharsByScene } from '../../data/chars.js'
import { getSceneById } from '../../data/scenes.js'

const store = useStore()
const sceneId = ref('')
const scene = ref(null)
const chars = ref([])

const learnedCount = computed(() => {
  const learned = store.state.learnedChars
  return chars.value.filter(c => learned.some(l => l.id === c.id)).length
})

const totalCount = computed(() => chars.value.length)

const firstUnlearned = computed(() => {
  const learned = store.state.learnedChars
  return chars.value.find(c => !learned.some(l => l.id === c.id))
})

function isLearned(charId) {
  return store.state.learnedChars.some(l => l.id === charId)
}

function goToLearn(char) {
  uni.navigateTo({ url: `/pages/learn/learn?id=${char.id}&scene=${sceneId.value}` })
}

function startLearn() {
  if (firstUnlearned.value) {
    goToLearn(firstUnlearned.value)
  }
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  sceneId.value = currentPage.options?.id || 'hospital'
  scene.value = getSceneById(sceneId.value)
  chars.value = getCharsByScene(sceneId.value)
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
  padding-bottom: 160rpx;
}

.scene-header {
  padding: 60rpx 40rpx 40rpx;
  color: #FFFFFF;
  text-align: center;
}

.scene-icon {
  font-size: 80rpx;
  margin-bottom: 16rpx;
}

.scene-name {
  font-size: 44rpx;
  font-weight: 700;
  margin-bottom: 12rpx;
}

.scene-desc {
  font-size: 28rpx;
  opacity: 0.9;
  margin-bottom: 16rpx;
}

.scene-progress-info {
  font-size: 26rpx;
  opacity: 0.8;
}

.char-list {
  display: flex;
  flex-wrap: wrap;
  padding: 20rpx 16rpx;
  gap: 16rpx;
}

.char-item {
  width: calc(25% - 12rpx);
  background: #FFFFFF;
  border-radius: 16rpx;
  padding: 24rpx 0;
  text-align: center;
  position: relative;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.char-item.learned {
  border: 2rpx solid #4CAF50;
}

.char-text {
  font-size: 56rpx;
  font-weight: 600;
  color: #333;
}

.char-pinyin {
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
}

.learned-mark {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  color: #4CAF50;
  font-size: 24rpx;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  padding: 20rpx 24rpx;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.06);
}
</style>
