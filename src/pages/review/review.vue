<template>
  <view class="page">
    <!-- 有待复习 -->
    <view v-if="step === 'list' && reviewList.length > 0" class="review-list-section">
      <view class="section-header">
        <view class="section-title">今日复习</view>
        <view class="section-count">{{ reviewList.length }} 个字</view>
      </view>

      <view class="review-card card" v-if="currentReview">
        <!-- 第一步：看字回忆 -->
        <view v-if="reviewStep === 'recall'" class="recall-step">
          <view class="review-char">{{ currentReview.char }}</view>
          <view class="review-hint">想想这个字怎么读？什么意思？</view>
          <view class="btn-large btn-primary" @click="showAnswer">看答案</view>
        </view>

        <!-- 第二步：显示答案 -->
        <view v-else-if="reviewStep === 'answer'" class="answer-step">
          <view class="review-char">{{ currentReview.char }}</view>
          <view class="review-pinyin">{{ currentReview.pinyin }}</view>
          <view class="review-meaning">{{ currentReview.meaning }}</view>
          <view class="review-examples">
            <text v-for="(ex, i) in currentReview.examples" :key="i" class="example-tag">{{ ex }}</text>
          </view>

          <view class="rating-buttons">
            <view class="rating-btn hard" @click="rate(1)">
              <text class="rating-emoji">😰</text>
              <text>忘了</text>
            </view>
            <view class="rating-btn ok" @click="rate(3)">
              <text class="rating-emoji">😐</text>
              <text>想了一会</text>
            </view>
            <view class="rating-btn easy" @click="rate(5)">
              <text class="rating-emoji">😊</text>
              <text>记得</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 复习完成 -->
    <view v-else-if="step === 'done'" class="done-section">
      <view class="done-icon">🎉</view>
      <view class="done-title">今日复习完成！</view>
      <view class="done-stats">
        复习了 <text class="done-number">{{ reviewedCount }}</text> 个字
      </view>
      <view class="btn-large btn-primary" @click="goHome">回到首页</view>
    </view>

    <!-- 没有复习任务 -->
    <view v-else class="empty-section">
      <view class="empty-icon">📚</view>
      <view class="empty-title">今天没有要复习的字</view>
      <view class="empty-desc">去学习新字吧！</view>
      <view class="btn-large btn-primary" @click="goHome">去学习</view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { getCharById } from '../../data/chars.js'
import { getTodayReviewList, calculateNextReview } from '../../utils/spacedRepetition.js'
import { playCharAudio } from '../../utils/audio.js'

const store = useStore()

const step = ref('list')
const reviewStep = ref('recall')
const reviewList = ref([])
const currentIndex = ref(0)
const reviewedCount = ref(0)

const currentReview = computed(() => {
  if (currentIndex.value >= reviewList.value.length) return null
  const record = reviewList.value[currentIndex.value]
  return getCharById(record.id)
})

function showAnswer() {
  reviewStep.value = 'answer'
  if (currentReview.value) {
    playCharAudio(currentReview.value.id)
  }
}

function rate(quality) {
  const record = reviewList.value[currentIndex.value]
  store.dispatch('markCharLearned', { charId: record.id, quality })
  reviewedCount.value++

  if (currentIndex.value < reviewList.value.length - 1) {
    currentIndex.value++
    reviewStep.value = 'recall'
  } else {
    step.value = 'done'
  }
}

function goHome() {
  uni.switchTab({ url: '/pages/index/index' })
}

onMounted(() => {
  const learnedChars = store.state.learnedChars
  reviewList.value = getTodayReviewList(learnedChars)

  if (reviewList.value.length > 0) {
    // 自动播放第一个字的读音
    const first = getCharById(reviewList.value[0].id)
    if (first) {
      setTimeout(() => playCharAudio(first.id), 300)
    }
  }
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 24rpx;
}

.section-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #333;
}

.section-count {
  font-size: 28rpx;
  color: #999;
}

.review-card {
  margin: 0 24rpx;
  padding: 60rpx 40rpx;
  text-align: center;
}

.recall-step,
.answer-step {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.review-char {
  font-size: 180rpx;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
}

.review-hint {
  font-size: 30rpx;
  color: #999;
  margin: 30rpx 0 50rpx;
}

.review-pinyin {
  font-size: 48rpx;
  color: #FF6B35;
  margin-top: 20rpx;
}

.review-meaning {
  font-size: 34rpx;
  color: #666;
  margin-top: 16rpx;
}

.review-examples {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16rpx;
  margin-top: 20rpx;
}

.example-tag {
  background: #FFF5F0;
  color: #FF6B35;
  padding: 10rpx 20rpx;
  border-radius: 100rpx;
  font-size: 28rpx;
}

.rating-buttons {
  display: flex;
  gap: 20rpx;
  margin-top: 50rpx;
  width: 100%;
}

.rating-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx 16rpx;
  border-radius: 20rpx;
  font-size: 26rpx;
  gap: 8rpx;
}

.rating-btn.hard {
  background: #FFE5E5;
  color: #FF4444;
}

.rating-btn.ok {
  background: #FFF5E0;
  color: #FF8800;
}

.rating-btn.easy {
  background: #E5FFE5;
  color: #44BB44;
}

.rating-emoji {
  font-size: 48rpx;
}

.done-section,
.empty-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 40rpx;
}

.done-icon,
.empty-icon {
  font-size: 120rpx;
  margin-bottom: 40rpx;
}

.done-title,
.empty-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 20rpx;
}

.done-stats {
  font-size: 32rpx;
  color: #666;
  margin-bottom: 60rpx;
}

.done-number {
  font-size: 56rpx;
  font-weight: 700;
  color: #FF6B35;
}

.empty-desc {
  font-size: 30rpx;
  color: #999;
  margin-bottom: 60rpx;
}
</style>
