<template>
  <view class="char-card" :class="{ 'is-learned': isLearned }">
    <!-- 已学标记 -->
    <view v-if="isLearned" class="learned-badge">✓ 已学</view>

    <!-- 大字 -->
    <view class="char-main" @click="handlePlayAudio">
      {{ charData.char }}
    </view>

    <!-- 拼音 -->
    <view v-if="showPinyin" class="pinyin">
      {{ charData.pinyin }}
    </view>

    <!-- 释义 -->
    <view v-if="showMeaning" class="meaning">
      {{ charData.meaning }}
    </view>

    <!-- 音频按钮 -->
    <view v-if="showAudio" class="audio-row">
      <audio-btn :text="charData.char" :char-id="charData.id" />
    </view>
  </view>
</template>

<script setup>
import { playCharAudio } from '../../utils/audio.js'
import AudioBtn from '../audio-btn/audio-btn.vue'

const props = defineProps({
  charData: {
    type: Object,
    required: true
  },
  showPinyin: {
    type: Boolean,
    default: true
  },
  showMeaning: {
    type: Boolean,
    default: true
  },
  showAudio: {
    type: Boolean,
    default: true
  },
  isLearned: {
    type: Boolean,
    default: false
  }
})

function handlePlayAudio() {
  playCharAudio(props.charData.id)
}
</script>

<style scoped>
.char-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 40rpx 32rpx;
  text-align: center;
  position: relative;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.char-card.is-learned {
  border: 3rpx solid #4CAF50;
}

.learned-badge {
  position: absolute;
  top: 16rpx;
  right: 16rpx;
  background: #4CAF50;
  color: #FFF;
  font-size: 22rpx;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.char-main {
  font-size: 160rpx;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
  margin: 20rpx 0;
}

.pinyin {
  font-size: 40rpx;
  color: #FF6B35;
  margin: 10rpx 0;
}

.meaning {
  font-size: 32rpx;
  color: #666;
  margin: 10rpx 0;
}

.audio-row {
  margin-top: 20rpx;
  display: flex;
  justify-content: center;
}
</style>
