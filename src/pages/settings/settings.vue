<template>
  <view class="page">
    <!-- 字体大小 -->
    <view class="card">
      <view class="setting-item">
        <view class="setting-label">字体大小</view>
        <view class="setting-control">
          <slider
            :value="fontSize"
            :min="1"
            :max="3"
            :step="1"
            show-value
            activeColor="#FF6B35"
            @change="onFontSizeChange"
          />
        </view>
      </view>
    </view>

    <!-- 语言设置 -->
    <view class="card">
      <view class="setting-item">
        <view class="setting-label">读音语言</view>
        <view class="lang-switch">
          <view
            class="lang-option"
            :class="{ active: audioLang === 'mandarin' }"
            @click="onLangChange('mandarin')"
          >普通话</view>
          <view
            class="lang-option"
            :class="{ active: audioLang === 'cantonese' }"
            @click="onLangChange('cantonese')"
          >粤语</view>
        </view>
      </view>
    </view>

    <!-- 开关设置 -->
    <view class="card">
      <view class="setting-item">
        <view class="setting-label">自动播放读音</view>
        <switch :checked="autoPlayAudio" color="#FF6B35" @change="onAutoPlayChange" />
      </view>

      <view class="setting-item">
        <view class="setting-label">显示拼音</view>
        <switch :checked="showPinyin" color="#FF6B35" @change="onPinyinChange" />
      </view>

      <view class="setting-item">
        <view class="setting-label">每日提醒</view>
        <switch :checked="dailyReminder" color="#FF6B35" @change="onReminderChange" />
      </view>

      <view v-if="dailyReminder" class="setting-item">
        <view class="setting-label">提醒时间</view>
        <picker mode="time" :value="reminderTime" @change="onTimeChange">
          <view class="time-picker">{{ reminderTime }}</view>
        </picker>
      </view>
    </view>

    <!-- 其他 -->
    <view class="card">
      <view class="menu-item" @click="clearCache">
        <text>🗑️</text>
        <text class="menu-text">清除缓存</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="showAbout">
        <text>ℹ️</text>
        <text class="menu-text">关于</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="feedback">
        <text>💬</text>
        <text class="menu-text">意见反馈</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from 'vuex'
import { getAudioLang, setAudioLang } from '../../utils/audio.js'

const store = useStore()

const fontSize = computed(() => store.state.settings.fontSize || 2)
const autoPlayAudio = computed(() => store.state.settings.autoPlayAudio !== false)
const showPinyin = computed(() => store.state.settings.showPinyin !== false)
const audioLang = ref(getAudioLang())
const dailyReminder = computed(() => store.state.settings.dailyReminder || false)
const reminderTime = computed(() => store.state.settings.reminderTime || '09:00')

function saveSettings(newSettings) {
  store.commit('SET_SETTINGS', newSettings)
  store.dispatch('saveProgress')
}

function onFontSizeChange(e) {
  saveSettings({ fontSize: e.detail.value })
}

function onAutoPlayChange(e) {
  saveSettings({ autoPlayAudio: e.detail.value })
}

function onPinyinChange(e) {
  saveSettings({ showPinyin: e.detail.value })
}

function onLangChange(lang) {
  audioLang.value = lang
  setAudioLang(lang)
  saveSettings({ audioLang: lang })
  uni.showToast({
    title: lang === 'mandarin' ? '已切换为普通话' : '已切换为粤语',
    icon: 'none'
  })
}

function onReminderChange(e) {
  saveSettings({ dailyReminder: e.detail.value })
}

function onTimeChange(e) {
  saveSettings({ reminderTime: e.detail.value })
}

function clearCache() {
  uni.showModal({
    title: '清除缓存',
    content: '确定要清除缓存吗？',
    success(res) {
      if (res.confirm) {
        uni.clearStorageSync()
        uni.showToast({ title: '已清除', icon: 'success' })
      }
    }
  })
}

function showAbout() {
  uni.showModal({
    title: '关于识字学堂',
    content: '版本：1.0.0\n\n帮助成年人学习常用汉字的小程序',
    showCancel: false
  })
}

function feedback() {
  uni.showModal({
    title: '意见反馈',
    content: '如有建议或问题，请联系我们：\nfeedback@example.com',
    showCancel: false
  })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F5;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  font-size: 32rpx;
  color: #333;
}

.setting-control {
  flex: 1;
  margin-left: 40rpx;
}

.lang-switch {
  display: flex;
  background: #F0F0F0;
  border-radius: 12rpx;
  overflow: hidden;
}

.lang-option {
  padding: 16rpx 32rpx;
  font-size: 28rpx;
  color: #666;
  transition: all 0.3s;
}

.lang-option.active {
  background: #FF6B35;
  color: #FFFFFF;
}

.time-picker {
  font-size: 32rpx;
  color: #FF6B35;
  padding: 8rpx 20rpx;
  background: #FFF5F0;
  border-radius: 8rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
  font-size: 34rpx;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-text {
  flex: 1;
  margin-left: 16rpx;
  color: #333;
}

.menu-arrow {
  color: #CCC;
  font-size: 40rpx;
}
</style>
