// 云开发服务模块
// 注意：env 需要替换为你的真实云环境ID

const ENV_ID = 'your-env-id' // TODO: 替换为你的云环境ID

/**
 * 初始化云开发
 */
export function initCloud() {
  // #ifdef MP-WEIXIN
  if (wx.cloud) {
    wx.cloud.init({
      env: ENV_ID,
      traceUser: true
    })
  }
  // #endif
}

/**
 * 获取用户 openid
 */
export async function getOpenid() {
  // #ifdef MP-WEIXIN
  try {
    const res = await wx.cloud.callFunction({ name: 'getOpenid' })
    return res.result.openid
  } catch (err) {
    console.error('获取openid失败:', err)
    return null
  }
  // #endif
  // #ifndef MP-WEIXIN
  return 'mock-openid-' + Date.now()
  // #endif
}

/**
 * 保存进度到云端
 */
export async function saveProgressToCloud(data) {
  // #ifdef MP-WEIXIN
  try {
    await wx.cloud.callFunction({
      name: 'saveProgress',
      data
    })
    return true
  } catch (err) {
    console.error('云端保存失败:', err)
    return false
  }
  // #endif
  return true
}

/**
 * 从云端加载进度
 */
export async function loadProgressFromCloud() {
  // #ifdef MP-WEIXIN
  try {
    const res = await wx.cloud.callFunction({ name: 'getReviewList' })
    return res.result
  } catch (err) {
    console.error('云端加载失败:', err)
    return null
  }
  // #endif
  return null
}

/**
 * 保存进度（本地+云端双写）
 */
export async function saveProgress(data) {
  // 先写本地
  uni.setStorageSync('learnedChars', data.learnedChars || [])
  uni.setStorageSync('totalStudyDays', data.totalStudyDays || 0)
  uni.setStorageSync('lastStudyDate', data.lastStudyDate || null)

  // 异步写云端
  await saveProgressToCloud(data)
}

/**
 * 加载进度（云端优先，本地兜底）
 */
export async function loadProgress() {
  // 先尝试云端
  const cloudData = await loadProgressFromCloud()
  if (cloudData && cloudData.learnedChars) {
    // 同步到本地
    uni.setStorageSync('learnedChars', cloudData.learnedChars)
    uni.setStorageSync('totalStudyDays', cloudData.totalStudyDays || 0)
    return cloudData
  }

  // 降级到本地
  return {
    learnedChars: uni.getStorageSync('learnedChars') || [],
    totalStudyDays: uni.getStorageSync('totalStudyDays') || 0,
    lastStudyDate: uni.getStorageSync('lastStudyDate') || null
  }
}

/**
 * 微信登录
 */
export async function wxLogin() {
  // #ifdef MP-WEIXIN
  try {
    const res = await wx.cloud.callFunction({ name: 'login' })
    return res.result
  } catch (err) {
    console.error('登录失败:', err)
    return null
  }
  // #endif
  return { openid: 'mock-openid' }
}
