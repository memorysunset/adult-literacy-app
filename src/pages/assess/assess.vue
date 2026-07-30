<template>
  <view class="page">
    <!-- 开始页 -->
    <view v-if="step === 'start'" class="start-section">
      <view class="start-icon">📝</view>
      <view class="start-title">测一测你认识多少字</view>
      <view class="start-desc">
        我们会随机给你看 20 个字，<br>
        认识就点「认识」，不认识就点「不认识」。<br>
        没有对错，只是了解一下你的情况。
      </view>
      <view class="btn-large btn-primary" @click="startAssess">开始测试</view>
    </view>

    <!-- 测试中 -->
    <view v-else-if="step === 'testing'" class="test-section">
      <view class="test-progress">
        <progress-bar :value="currentIndex + 1" :max="testChars.length" />
        <view class="progress-text">{{ currentIndex + 1 }} / {{ testChars.length }}</view>
      </view>

      <view class="test-card card">
        <view class="test-char">{{ currentChar.char }}</view>
        <view class="test-pinyin">{{ currentChar.pinyin }}</view>
      </view>

      <view class="test-actions">
        <view class="btn-large btn-secondary" @click="answer(false)">不认识</view>
        <view class="btn-large btn-primary" @click="answer(true)">认识</view>
      </view>
    </view>

    <!-- 结果页 -->
    <view v-else-if="step === 'result'" class="result-section">
      <view class="result-icon">🎉</view>
      <view class="result-title">测试完成！</view>
      <view class="result-count">
        你认识 <text class="result-number">{{ knownCount }}</text> 个字
      </view>
      <view class="result-desc">
        {{ resultMessage }}
      </view>
      <view class="btn-large btn-primary" @click="startLearning">开始学习</view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from 'vuex'
import { getAllChars } from '../../data/chars.js'
import ProgressBar from '../../components/progress-bar/progress-bar.vue'

const store = useStore()

const step = ref('start')
const testChars = ref([])
const currentIndex = ref(0)
const knownChars = ref([])

const currentChar = computed(() => testChars.value[currentIndex.value])
const knownCount = computed(() => knownChars.value.length)

const resultMessage = computed(() => {
  const count = knownCount.value
  if (count <= 5) return '没关系，从头开始学，每天学几个字，很快就能进步！'
  if (count <= 10) return '有一些基础了，继续加油！'
  if (count <= 15) return '不错哦，已经认识不少字了！'
  return '很棒！你已经认识很多字了！'
})

function startAssess() {
  // 随机选20个字
  const all = getAllChars()
  const shuffled = [...all].sort(() => Math.random() - 0.5)
  testChars.value = shuffled.slice(0, 20)
  currentIndex.value = 0
  knownChars.value = []
  step.value = 'testing'
}

function answer(known) {
  if (known) {
    knownChars.value.push(currentChar.value)
  }

  if (currentIndex.value < testChars.value.length - 1) {
    currentIndex.value++
  } else {
    finishAssess()
  }
}

function finishAssess() {
  // 标记已认识的字
  knownChars.value.forEach(char => {
    store.dispatch('markCharLearned', { charId: char.id })
  })

  store.commit('SET_ASSESSED', true)
  store.commit('SET_ASSESS_RESULTS', {
    knownCount: knownCount.value,
    total: testChars.value.length,
    knownChars: knownChars.value.map(c => c.id)
  })
  store.dispatch('saveProgress')

  step.value = 'result'
}

function startLearning() {
  uni.switchTab({ url: '/pages/index/index' })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
}

.start-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 40rpx;
}

.start-icon {
  font-size: 120rpx;
  margin-bottom: 40rpx;
}

.start-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 30rpx;
}

.start-desc {
  font-size: 30rpx;
  color: #666;
  text-align: center;
  line-height: 1.8;
  margin-bottom: 60rpx;
}

.test-section {
  padding: 40rpx 24rpx;
}

.test-progress {
  margin-bottom: 40rpx;
}

.progress-text {
  text-align: center;
  font-size: 28rpx;
  color: #666;
  margin-top: 12rpx;
}

.test-card {
  text-align: center;
  padding: 80rpx 40rpx;
}

.test-char {
  font-size: 200rpx;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
}

.test-pinyin {
  font-size: 44rpx;
  color: #FF6B35;
  margin-top: 20rpx;
}

.test-actions {
  display: flex;
  gap: 24rpx;
  margin-top: 60rpx;
}

.test-actions .btn-large {
  flex: 1;
}

.result-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 40rpx;
}

.result-icon {
  font-size: 120rpx;
  margin-bottom: 40rpx;
}

.result-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 30rpx;
}

.result-count {
  font-size: 36rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.result-number {
  font-size: 72rpx;
  font-weight: 700;
  color: #FF6B35;
}

.result-desc {
  font-size: 30rpx;
  color: #999;
  text-align: center;
  margin-bottom: 60rpx;
}
</style>
