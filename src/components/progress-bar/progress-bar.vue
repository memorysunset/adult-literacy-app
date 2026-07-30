<template>
  <view class="progress-bar" :style="{ height: height + 'rpx' }">
    <view class="progress-track">
      <view
        class="progress-fill"
        :style="{
          width: percent + '%',
          background: color
        }"
      />
    </view>
    <view v-if="label" class="progress-label">{{ label }}</view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: Number,
    default: 0
  },
  max: {
    type: Number,
    default: 100
  },
  color: {
    type: String,
    default: '#FF6B35'
  },
  height: {
    type: Number,
    default: 12
  },
  label: {
    type: String,
    default: ''
  },
  showLabel: {
    type: Boolean,
    default: false
  }
})

const percent = computed(() => {
  if (props.max <= 0) return 0
  return Math.min(100, Math.round((props.value / props.max) * 100))
})
</script>

<style scoped>
.progress-bar {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.progress-track {
  flex: 1;
  height: 100%;
  background: #EEEEEE;
  border-radius: 100rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 100rpx;
  transition: width 0.3s ease;
}

.progress-label {
  font-size: 24rpx;
  color: #666;
  white-space: nowrap;
}
</style>
