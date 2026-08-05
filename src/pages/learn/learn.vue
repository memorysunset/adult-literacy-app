<template>
  <view class="page">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-back" @click="goBack">← 返回</view>
      <view class="nav-title">{{ sceneName }}</view>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 学习卡片 -->
    <view class="learn-card">
      <!-- 大字 -->
      <view class="char-display" @click="playAudio">
        {{ charData?.char }}
      </view>

      <!-- 拼音 -->
      <view class="pinyin">{{ charData?.pinyin }}</view>

      <!-- 助记图片 -->
      <view class="mnemonic-section">
        <image
          v-if="showMnemonic"
          class="mnemonic-image"
          :src="mnemonicImageSrc"
          mode="aspectFit"
          @error="onImageError"
        />
        <view v-else class="mnemonic-placeholder">
          <text class="mnemonic-hint">💡 助记图</text>
          <text class="mnemonic-tip">图形帮助记忆</text>
        </view>
        <view class="mnemonic-toggle" @click="toggleMnemonic">
          {{ showMnemonic ? '🙈 隐藏助记图' : '👁️ 显示助记图' }}
        </view>
      </view>

      <!-- 释义 -->
      <view class="meaning">{{ charData?.meaning }}</view>

      <!-- 例词 -->
      <view class="examples">
        <view
          v-for="(ex, i) in charData?.examples"
          :key="i"
          class="example-tag"
        >{{ ex }}</view>
      </view>

      <!-- 语言切换 -->
      <view class="lang-switch">
        <view
          class="lang-btn"
          :class="{ active: currentLang === 'mandarin' }"
          @click="switchLang('mandarin')"
        >🎙️ 普通话</view>
        <view
          class="lang-btn"
          :class="{ active: currentLang === 'cantonese' }"
          @click="switchLang('cantonese')"
        >🎙️ 粤语</view>
      </view>

      <!-- 音频按钮 -->
      <view class="audio-section">
        <audio-btn :char-id="charData?.id" :text="charData?.char" :lang="currentLang" />
      </view>
    </view>

    <!-- 操作区 -->
    <view class="actions">
      <view class="btn-large btn-secondary" @click="markUnfamiliar">还不熟</view>
      <view class="btn-large btn-primary" @click="markLearned">记住了</view>
    </view>

    <!-- 助记练习入口 -->
    <view class="memory-entry" @click="goToMemory">
      <text>🧠</text>
      <text>助记练习</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { getCharById, getCharsByScene } from '../../data/chars.js'
import { getSceneById } from '../../data/scenes.js'
import { playCharAudio, getAudioLang, setAudioLang } from '../../utils/audio.js'
import { getMnemonicImage } from '../../utils/image.js'
import AudioBtn from '../../components/audio-btn/audio-btn.vue'

const store = useStore()
const statusBarHeight = ref(44)
const charData = ref(null)
const sceneName = ref('')
const sceneId = ref('')
const charId = ref('')
const currentLang = ref(getAudioLang())
const showMnemonic = ref(false)
const mnemonicImageError = ref(false)

const mnemonicImageSrc = computed(() => {
  if (!charData.value) return ''
  return getMnemonicImage(charData.value.id)
})

function toggleMnemonic() {
  showMnemonic.value = !showMnemonic.value
  if (showMnemonic.value) {
    mnemonicImageError.value = false
  }
}

function onImageError() {
  mnemonicImageError.value = true
  showMnemonic.value = false
}

function switchLang(lang) {
  currentLang.value = lang
  setAudioLang(lang)
  // 自动播放切换后的语言
  playAudio()
}

function playAudio() {
  if (charData.value) {
    playCharAudio(charData.value.id, currentLang.value)
  }
}

function markLearned() {
  store.dispatch('markCharLearned', { charId: charData.value.id })
  goNext()
}

function markUnfamiliar() {
  goNext()
}

function goNext() {
  // 找下一个未学的字
  const chars = getCharsByScene(sceneId.value)
  const learned = store.state.learnedChars
  const currentIdx = chars.findIndex(c => c.id === charId.value)
  const nextUnlearned = chars.slice(currentIdx + 1).find(c => !learned.some(l => l.id === c.id))

  if (nextUnlearned) {
    uni.redirectTo({ url: `/pages/learn/learn?id=${nextUnlearned.id}&scene=${sceneId.value}` })
  } else {
    uni.showToast({ title: '这个场景学完啦！', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  }
}

function goBack() {
  uni.navigateBack()
}

function goToMemory() {
  uni.navigateTo({ url: '/pages/memory/memory' })
}

onMounted(() => {
  // 获取状态栏高度
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight || 44

  // 获取参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  charId.value = currentPage.options?.id || 'c001'
  sceneId.value = currentPage.options?.scene || 'hospital'

  charData.value = getCharById(charId.value)
  const scene = getSceneById(sceneId.value)
  sceneName.value = scene?.name || '学习'

  // 自动播放读音
  setTimeout(() => {
    playAudio()
  }, 300)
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

.learn-card {
  background: #FFFFFF;
  border-radius: 32rpx;
  margin: 40rpx 24rpx;
  padding: 60rpx 40rpx;
  text-align: center;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.08);
}

.char-display {
  font-size: 200rpx;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
  margin-bottom: 20rpx;
}

.pinyin {
  font-size: 48rpx;
  color: #FF6B35;
  margin-bottom: 16rpx;
}

.meaning {
  font-size: 34rpx;
  color: #666;
  margin-bottom: 24rpx;
}

.examples {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16rpx;
  margin-bottom: 30rpx;
}

.example-tag {
  background: #FFF5F0;
  color: #FF6B35;
  padding: 12rpx 24rpx;
  border-radius: 100rpx;
  font-size: 28rpx;
}

.mnemonic-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30rpx;
}

.mnemonic-image {
  width: 400rpx;
  height: 400rpx;
  border-radius: 16rpx;
  background: #F8F8F8;
}

.mnemonic-placeholder {
  width: 400rpx;
  height: 240rpx;
  border: 3rpx dashed #DDDDDD;
  border-radius: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}

.mnemonic-hint {
  font-size: 40rpx;
}

.mnemonic-tip {
  font-size: 24rpx;
  color: #999;
}

.mnemonic-toggle {
  margin-top: 16rpx;
  font-size: 26rpx;
  color: #FF6B35;
  padding: 8rpx 20rpx;
  background: #FFF5F0;
  border-radius: 100rpx;
}

.lang-switch {
  display: flex;
  justify-content: center;
  gap: 20rpx;
  margin-bottom: 24rpx;
}

.lang-btn {
  padding: 16rpx 32rpx;
  border: 2rpx solid #E0E0E0;
  border-radius: 100rpx;
  font-size: 28rpx;
  color: #666;
  background: #F8F8F8;
  transition: all 0.3s;
}

.lang-btn.active {
  border-color: #FF6B35;
  color: #FF6B35;
  background: #FFF5F0;
  font-weight: 600;
}

.audio-section {
  display: flex;
  justify-content: center;
}

.actions {
  display: flex;
  gap: 24rpx;
  padding: 0 24rpx;
  margin-top: 40rpx;
}

.actions .btn-large {
  flex: 1;
}

.memory-entry {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  margin-top: 30rpx;
  padding: 20rpx;
  font-size: 32rpx;
  color: #FF6B35;
}
</style>
