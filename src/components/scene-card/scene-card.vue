<template>
  <view class="scene-card" :style="{ borderLeftColor: scene.color }" @click="$emit('click')">
    <view class="scene-icon">{{ scene.icon }}</view>
    <view class="scene-info">
      <view class="scene-name">{{ scene.name }}</view>
      <view class="scene-desc">{{ scene.description }}</view>
      <view class="scene-progress">
        <progress-bar
          :value="learnedCount"
          :max="totalCount"
          :color="scene.color"
          :height="8"
        />
        <view class="progress-text">{{ learnedCount }}/{{ totalCount }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import ProgressBar from '../progress-bar/progress-bar.vue'

defineProps({
  scene: {
    type: Object,
    required: true
  },
  learnedCount: {
    type: Number,
    default: 0
  },
  totalCount: {
    type: Number,
    default: 27
  }
})

defineEmits(['click'])
</script>

<style scoped>
.scene-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin: 16rpx 24rpx;
  display: flex;
  align-items: center;
  border-left: 8rpx solid;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.scene-icon {
  font-size: 64rpx;
  margin-right: 24rpx;
}

.scene-info {
  flex: 1;
}

.scene-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.scene-desc {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 16rpx;
}

.scene-progress {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.progress-text {
  font-size: 24rpx;
  color: #666;
  white-space: nowrap;
}
</style>
