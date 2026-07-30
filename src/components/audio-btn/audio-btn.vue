<template>
  <view class="audio-btn" :class="{ playing: isPlaying }" @click="handlePlay">
    <text class="audio-icon">{{ isPlaying ? '🔊' : '🔈' }}</text>
    <text class="audio-text">{{ isPlaying ? '播放中...' : '听读音' }}</text>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { playCharAudio, stopAudio } from '../../utils/audio.js'

const props = defineProps({
  src: {
    type: String,
    default: ''
  },
  text: {
    type: String,
    default: ''
  },
  charId: {
    type: String,
    default: ''
  },
  lang: {
    type: String,
    default: ''
  }
})

const isPlaying = ref(false)

function handlePlay() {
  if (isPlaying.value) {
    stopAudio()
    isPlaying.value = false
    return
  }

  isPlaying.value = true

  if (props.charId) {
    playCharAudio(props.charId, props.lang || undefined, () => {
      isPlaying.value = false
    })
  }
}
</script>

<style scoped>
.audio-btn {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  background: #FFF5F0;
  border: 2rpx solid #FF6B35;
  border-radius: 100rpx;
  padding: 16rpx 32rpx;
  transition: all 0.3s;
}

.audio-btn.playing {
  background: #FF6B35;
  border-color: #FF6B35;
}

.audio-icon {
  font-size: 36rpx;
}

.audio-text {
  font-size: 28rpx;
  color: #FF6B35;
}

.audio-btn.playing .audio-text {
  color: #FFFFFF;
}
</style>
