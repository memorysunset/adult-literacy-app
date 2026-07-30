<template>
  <view class="page">
    <!-- 拍照区 -->
    <view class="camera-section">
      <view v-if="!imageSrc" class="camera-placeholder" @click="chooseImage">
        <view class="camera-icon">📷</view>
        <view class="camera-text">点击拍照或选择图片</view>
      </view>
      <image v-else :src="imageSrc" class="preview-image" mode="aspectFit" />
    </view>

    <!-- 操作按钮 -->
    <view v-if="imageSrc" class="action-row">
      <view class="btn-secondary-small" @click="resetImage">重新选择</view>
      <view class="btn-primary-small" @click="recognize">识别文字</view>
    </view>

    <!-- 识别结果 -->
    <view v-if="resultChars.length > 0" class="result-section card">
      <view class="section-title">识别结果</view>
      <view class="result-chars">
        <view
          v-for="item in resultChars"
          :key="item.charData.id"
          class="result-char-item"
          :class="{ learned: item.isLearned }"
        >
          <view class="result-char">{{ item.charData.char }}</view>
          <view class="result-pinyin">{{ item.charData.pinyin }}</view>
          <view class="result-actions">
            <view class="mini-btn" @click="playAudio(item.charData)">🔊</view>
            <view
              v-if="!item.isLearned"
              class="mini-btn add"
              @click="addToLearn(item.charData)"
            >+ 学</view>
            <view v-else class="mini-btn learned-mark">✓ 已学</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 空结果提示 -->
    <view v-if="recognized && resultChars.length === 0" class="empty-result card">
      <view class="empty-text">没有识别到已收录的汉字</view>
      <view class="empty-hint">试试拍一些常见的字</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useStore } from 'vuex'
import { getAllChars } from '../../data/chars.js'
import { playCharAudio } from '../../utils/audio.js'

const store = useStore()
const imageSrc = ref('')
const resultChars = ref([])
const recognized = ref(false)

function chooseImage() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera', 'album'],
    success(res) {
      imageSrc.value = res.tempFilePaths[0]
      resultChars.value = []
      recognized.value = false
    }
  })
}

function resetImage() {
  imageSrc.value = ''
  resultChars.value = []
  recognized.value = false
}

async function recognize() {
  if (!imageSrc.value) return

  uni.showLoading({ title: '识别中...' })

  try {
    let text = ''

    // #ifdef MP-WEIXIN
    try {
      const res = await wx.cloud.callFunction({
        name: 'ocrRecognize',
        data: { imageUrl: imageSrc.value }
      })
      text = res.result.text || ''
    } catch (cloudErr) {
      // 云函数不可用，使用模拟结果
      console.log('云函数不可用，使用模拟结果')
      text = '医院挂号门诊药房'
    }
    // #endif

    // #ifndef MP-WEIXIN
    // 模拟OCR结果
    text = '医院挂号门诊药房'
    // #endif

    matchChars(text)
  } catch (err) {
    console.error('OCR失败:', err)
    uni.showToast({ title: '识别失败，请重试', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

function matchChars(text) {
  recognized.value = true
  const allChars = getAllChars()
  const learned = store.state.learnedChars
  const matched = []

  for (const charObj of allChars) {
    if (text.includes(charObj.char)) {
      matched.push({
        charData: charObj,
        isLearned: learned.some(l => l.id === charObj.id)
      })
    }
  }

  resultChars.value = matched
}

function playAudio(charData) {
  playCharAudio(charData.id)
}

function addToLearn(charData) {
  store.dispatch('markCharLearned', { charId: charData.id })
  // 更新结果列表
  const item = resultChars.value.find(r => r.charData.id === charData.id)
  if (item) item.isLearned = true
  uni.showToast({ title: '已加入学习', icon: 'success' })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
}

.camera-section {
  margin: 24rpx;
  border-radius: 24rpx;
  overflow: hidden;
  background: #FFFFFF;
  min-height: 400rpx;
}

.camera-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400rpx;
  border: 3rpx dashed #CCCCCC;
  border-radius: 24rpx;
  margin: 24rpx;
}

.camera-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.camera-text {
  font-size: 32rpx;
  color: #999;
}

.preview-image {
  width: 100%;
  height: 400rpx;
}

.action-row {
  display: flex;
  gap: 20rpx;
  padding: 0 24rpx;
  margin-bottom: 24rpx;
}

.btn-primary-small,
.btn-secondary-small {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  border-radius: 40rpx;
  font-size: 30rpx;
}

.btn-primary-small {
  background: #FF6B35;
  color: #FFFFFF;
}

.btn-secondary-small {
  background: #FFFFFF;
  color: #666;
  border: 2rpx solid #DDD;
}

.section-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 20rpx;
}

.result-chars {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.result-char-item {
  width: calc(33.33% - 11rpx);
  background: #F8F8F8;
  border-radius: 16rpx;
  padding: 20rpx 12rpx;
  text-align: center;
}

.result-char-item.learned {
  border: 2rpx solid #4CAF50;
}

.result-char {
  font-size: 48rpx;
  font-weight: 600;
  color: #333;
}

.result-pinyin {
  font-size: 22rpx;
  color: #999;
  margin: 8rpx 0;
}

.result-actions {
  display: flex;
  justify-content: center;
  gap: 8rpx;
}

.mini-btn {
  padding: 6rpx 12rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
}

.mini-btn.add {
  background: #FF6B35;
  color: #FFFFFF;
}

.mini-btn.learned-mark {
  color: #4CAF50;
}

.empty-result {
  text-align: center;
  padding: 60rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #666;
  margin-bottom: 12rpx;
}

.empty-hint {
  font-size: 26rpx;
  color: #999;
}
</style>
