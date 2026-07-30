// 音频播放工具

let audioContext = null

/**
 * 获取音频上下文（单例）
 */
function getAudioContext() {
  if (!audioContext) {
    audioContext = uni.createInnerAudioContext()
    audioContext.autoplay = false
  }
  return audioContext
}

/**
 * 播放音频
 * @param {string} src - 音频地址
 * @param {Function} onEnd - 播放结束回调
 */
export function playAudio(src, onEnd) {
  const ctx = getAudioContext()
  ctx.stop()
  ctx.src = src

  if (onEnd) {
    ctx.offEnded()
    ctx.onEnded(onEnd)
  }

  ctx.play()
}

/**
 * 停止播放
 */
export function stopAudio() {
  if (audioContext) {
    audioContext.stop()
  }
}

/**
 * 销毁音频实例
 */
export function destroyAudio() {
  if (audioContext) {
    audioContext.destroy()
    audioContext = null
  }
}

/**
 * 获取当前语言设置
 * @returns {string} 'mandarin' 或 'cantonese'
 */
export function getAudioLang() {
  return uni.getStorageSync('audio_lang') || 'mandarin'
}

/**
 * 设置语言
 * @param {string} lang - 'mandarin' 或 'cantonese'
 */
export function setAudioLang(lang) {
  uni.setStorageSync('audio_lang', lang)
}

/**
 * 播放汉字读音
 * @param {string} charId - 字的ID (如 'c001')
 * @param {string} lang - 语言 ('mandarin' 或 'cantonese')
 * @param {Function} onEnd - 播放结束回调
 */
export function playCharAudio(charId, lang, onEnd) {
  // 如果没传lang，使用设置里的语言
  if (typeof lang === 'function') {
    onEnd = lang
    lang = getAudioLang()
  }
  if (!lang) {
    lang = getAudioLang()
  }

  const src = `/pages-sub/audio/static/audio/${charId}_${lang}.mp3`
  playAudio(src, onEnd)
}
