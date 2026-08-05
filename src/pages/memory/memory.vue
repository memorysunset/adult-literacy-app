<template>
  <view class="page">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-back" @click="goBack">← 返回</view>
      <view class="nav-title">助记练习</view>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 练习模式选择 -->
    <view v-if="step === 'select'" class="select-section">
      <view class="select-title">选择练习方式</view>

      <view class="mode-card" @click="startMode('listen')">
        <view class="mode-icon">👂</view>
        <view class="mode-info">
          <view class="mode-name">听音选字</view>
          <view class="mode-desc">听读音，选出正确的字</view>
        </view>
      </view>

      <view class="mode-card" @click="startMode('image')">
        <view class="mode-icon">🖼️</view>
        <view class="mode-info">
          <view class="mode-name">看图选字</view>
          <view class="mode-desc">看助记图，选出对应的字</view>
        </view>
      </view>

      <view class="mode-card" @click="startMode('match')">
        <view class="mode-icon">🔗</view>
        <view class="mode-info">
          <view class="mode-name">字义配对</view>
          <view class="mode-desc">看字，选出正确的意思</view>
        </view>
      </view>

      <view class="mode-card" @click="startMode('scene')">
        <view class="mode-icon">🏘️</view>
        <view class="mode-info">
          <view class="mode-name">场景回忆</view>
          <view class="mode-desc">看场景，回忆学过的字</view>
        </view>
      </view>
    </view>

    <!-- 听音选字 -->
    <view v-else-if="step === 'listen'" class="practice-section">
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
      </view>
      <view class="progress-text">{{ currentIndex + 1 }} / {{ practiceList.length }}</view>

      <view class="practice-card card">
        <view class="audio-btn-large" @click="playQuestionAudio">
          <text>🔊</text>
          <text>点击听读音</text>
        </view>

        <view class="options-grid">
          <view
            v-for="(option, i) in currentOptions"
            :key="i"
            class="option-item"
            :class="{
              selected: selectedOption === i,
              correct: showResult && i === correctIndex,
              wrong: showResult && selectedOption === i && i !== correctIndex
            }"
            @click="selectOption(i)"
          >
            <text class="option-char">{{ option.char }}</text>
          </view>
        </view>
      </view>

      <view v-if="showResult" class="result-actions">
        <view class="btn-large btn-primary" @click="nextQuestion">下一题</view>
      </view>
    </view>

    <!-- 看图选字 -->
    <view v-else-if="step === 'image'" class="practice-section">
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
      </view>
      <view class="progress-text">{{ currentIndex + 1 }} / {{ practiceList.length }}</view>

      <view class="practice-card card">
        <view class="question-hint">看图，选出对应的字</view>
        <image
          class="question-image"
          :src="currentMnemonicImage"
          mode="aspectFit"
          @error="onImageLoadError"
        />

        <view class="options-grid">
          <view
            v-for="(option, i) in currentOptions"
            :key="i"
            class="option-item"
            :class="{
              selected: selectedOption === i,
              correct: showResult && i === correctIndex,
              wrong: showResult && selectedOption === i && i !== correctIndex
            }"
            @click="selectOption(i)"
          >
            <text class="option-char">{{ option.char }}</text>
            <text class="option-pinyin">{{ option.pinyin }}</text>
          </view>
        </view>
      </view>

      <view v-if="showResult" class="result-actions">
        <view class="btn-large btn-primary" @click="nextQuestion">下一题</view>
      </view>
    </view>

    <!-- 字义配对 -->
    <view v-else-if="step === 'match'" class="practice-section">
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
      </view>
      <view class="progress-text">{{ currentIndex + 1 }} / {{ practiceList.length }}</view>

      <view class="practice-card card">
        <view class="question-char">{{ currentQuestion?.char }}</view>
        <view class="question-pinyin">{{ currentQuestion?.pinyin }}</view>

        <view class="options-list">
          <view
            v-for="(option, i) in currentOptions"
            :key="i"
            class="option-item-text"
            :class="{
              selected: selectedOption === i,
              correct: showResult && i === correctIndex,
              wrong: showResult && selectedOption === i && i !== correctIndex
            }"
            @click="selectOption(i)"
          >
            <text>{{ option.meaning }}</text>
          </view>
        </view>
      </view>

      <view v-if="showResult" class="result-actions">
        <view class="btn-large btn-primary" @click="nextQuestion">下一题</view>
      </view>
    </view>

    <!-- 场景回忆 -->
    <view v-else-if="step === 'scene'" class="practice-section">
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
      </view>
      <view class="progress-text">{{ currentIndex + 1 }} / {{ practiceList.length }}</view>

      <view class="practice-card card">
        <view class="scene-hint">在「{{ currentScene?.name }}」场景中，这个字是什么意思？</view>
        <view class="question-char">{{ currentQuestion?.char }}</view>
        <view class="question-pinyin">{{ currentQuestion?.pinyin }}</view>

        <view class="options-list">
          <view
            v-for="(option, i) in currentOptions"
            :key="i"
            class="option-item-text"
            :class="{
              selected: selectedOption === i,
              correct: showResult && i === correctIndex,
              wrong: showResult && selectedOption === i && i !== correctIndex
            }"
            @click="selectOption(i)"
          >
            <text>{{ option.meaning }}</text>
          </view>
        </view>
      </view>

      <view v-if="showResult" class="result-actions">
        <view class="btn-large btn-primary" @click="nextQuestion">下一题</view>
      </view>
    </view>

    <!-- 练习完成 -->
    <view v-else-if="step === 'done'" class="done-section">
      <view class="done-icon">🎉</view>
      <view class="done-title">练习完成！</view>
      <view class="done-stats">
        <view class="stat-item">
          <view class="stat-value">{{ correctCount }}</view>
          <view class="stat-label">答对</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ practiceList.length }}</view>
          <view class="stat-label">总题数</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ accuracy }}%</view>
          <view class="stat-label">正确率</view>
        </view>
      </view>
      <view class="done-message">{{ doneMessage }}</view>
      <view class="btn-large btn-primary" @click="goBack">返回</view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { getCharById, getAllChars } from '../../data/chars.js'
import { getSceneById } from '../../data/scenes.js'
import { playCharAudio, getAudioLang } from '../../utils/audio.js'
import { getMnemonicImage } from '../../utils/image.js'

const store = useStore()
const statusBarHeight = ref(44)
const step = ref('select')
const mode = ref('')
const practiceList = ref([])
const currentIndex = ref(0)
const selectedOption = ref(-1)
const showResult = ref(false)
const correctCount = ref(0)
const currentOptions = ref([])
const correctIndex = ref(0)
const currentScene = ref(null)

const progressPercent = computed(() => {
  if (practiceList.value.length === 0) return 0
  return ((currentIndex.value + 1) / practiceList.value.length) * 100
})

const accuracy = computed(() => {
  if (practiceList.value.length === 0) return 0
  return Math.round((correctCount.value / practiceList.value.length) * 100)
})

const doneMessage = computed(() => {
  const acc = accuracy.value
  if (acc >= 90) return '太棒了！你已经掌握得很好了！'
  if (acc >= 70) return '很不错！继续加油！'
  if (acc >= 50) return '还可以，多练习几次会更好！'
  return '没关系，慢慢来，多练习就好了！'
})

const currentQuestion = computed(() => {
  if (currentIndex.value >= practiceList.value.length) return null
  return practiceList.value[currentIndex.value]
})

const currentMnemonicImage = computed(() => {
  if (!currentQuestion.value) return ''
  return getMnemonicImage(currentQuestion.value.id)
})

function onImageLoadError() {
  console.log('助记图加载失败:', currentQuestion.value?.id)
}

function goBack() {
  uni.navigateBack()
}

function startMode(selectedMode) {
  mode.value = selectedMode
  const learnedChars = store.state.learnedChars

  if (learnedChars.length < 4) {
    uni.showToast({ title: '至少需要学4个字才能练习', icon: 'none' })
    return
  }

  // 获取已学的字
  const chars = learnedChars.map(record => getCharById(record.id)).filter(Boolean)

  // 随机选择10个字（或更少）
  const shuffled = [...chars].sort(() => Math.random() - 0.5)
  practiceList.value = shuffled.slice(0, Math.min(10, shuffled.length))

  currentIndex.value = 0
  correctCount.value = 0
  step.value = selectedMode
  generateOptions()
}

function generateOptions() {
  const question = currentQuestion.value
  if (!question) return

  const allChars = getAllChars()
  const wrongOptions = allChars
    .filter(c => c.id !== question.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)

  const options = [question, ...wrongOptions].sort(() => Math.random() - 0.5)
  currentOptions.value = options
  correctIndex.value = options.findIndex(o => o.id === question.id)

  // 如果是场景模式，获取场景信息
  if (mode.value === 'scene' && question.scenes && question.scenes.length > 0) {
    currentScene.value = getSceneById(question.scenes[0])
  }

  selectedOption.value = -1
  showResult.value = false
}

function playQuestionAudio() {
  const question = currentQuestion.value
  if (question) {
    playCharAudio(question.id, getAudioLang())
  }
}

function selectOption(index) {
  if (showResult.value) return

  selectedOption.value = index
  showResult.value = true

  if (index === correctIndex.value) {
    correctCount.value++
  }
}

function nextQuestion() {
  if (currentIndex.value < practiceList.value.length - 1) {
    currentIndex.value++
    generateOptions()
  } else {
    step.value = 'done'
  }
}

onMounted(() => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight || 44
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
}

.nav-bar {
  background: linear-gradient(135deg, #FF6B35, #FF8F65);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  color: #FFFFFF;
}

.nav-back {
  font-size: 30rpx;
  padding: 10rpx 20rpx;
}

.nav-title {
  font-size: 34rpx;
  font-weight: 600;
}

.nav-placeholder {
  width: 100rpx;
}

.select-section {
  padding: 40rpx 24rpx;
}

.select-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 30rpx;
  text-align: center;
}

.mode-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  display: flex;
  align-items: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.mode-icon {
  font-size: 60rpx;
  margin-right: 24rpx;
}

.mode-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.mode-desc {
  font-size: 26rpx;
  color: #999;
}

.practice-section {
  padding: 20rpx 24rpx;
}

.progress-bar {
  height: 12rpx;
  background: #E0E0E0;
  border-radius: 6rpx;
  overflow: hidden;
  margin-bottom: 12rpx;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #FF6B35, #FF8F65);
  transition: width 0.3s;
}

.progress-text {
  text-align: center;
  font-size: 24rpx;
  color: #999;
  margin-bottom: 20rpx;
}

.practice-card {
  text-align: center;
  padding: 40rpx;
}

.audio-btn-large {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: 30rpx;
  background: #FFF5F0;
  border-radius: 20rpx;
  margin-bottom: 30rpx;
  font-size: 32rpx;
  color: #FF6B35;
}

.question-char {
  font-size: 120rpx;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
  margin-bottom: 10rpx;
}

.question-pinyin {
  font-size: 36rpx;
  color: #FF6B35;
  margin-bottom: 20rpx;
}

.question-hint {
  font-size: 30rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.question-image {
  width: 320rpx;
  height: 320rpx;
  margin: 0 auto 30rpx;
  border-radius: 16rpx;
  background: #F8F8F8;
}

.scene-hint {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.options-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  margin-top: 20rpx;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-top: 20rpx;
}

.option-item {
  background: #F8F8F8;
  border: 3rpx solid #E0E0E0;
  border-radius: 16rpx;
  padding: 24rpx 30rpx;
  text-align: center;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}

.option-item-text {
  background: #F8F8F8;
  border: 3rpx solid #E0E0E0;
  border-radius: 16rpx;
  padding: 24rpx 30rpx;
  transition: all 0.3s;
}

.option-char {
  font-size: 48rpx;
  font-weight: 600;
  color: #333;
}

.option-pinyin {
  font-size: 22rpx;
  color: #999;
  margin-top: 4rpx;
}

.option-item.selected,
.option-item-text.selected {
  border-color: #FF6B35;
  background: #FFF5F0;
}

.option-item.correct,
.option-item-text.correct {
  border-color: #4CAF50;
  background: #E8F5E9;
}

.option-item.wrong,
.option-item-text.wrong {
  border-color: #F44336;
  background: #FFEBEE;
}

.result-actions {
  margin-top: 30rpx;
}

.done-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 40rpx;
}

.done-icon {
  font-size: 100rpx;
  margin-bottom: 30rpx;
}

.done-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 40rpx;
}

.done-stats {
  display: flex;
  gap: 40rpx;
  margin-bottom: 30rpx;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 48rpx;
  font-weight: 700;
  color: #FF6B35;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

.done-message {
  font-size: 30rpx;
  color: #666;
  margin-bottom: 40rpx;
  text-align: center;
}
</style>
