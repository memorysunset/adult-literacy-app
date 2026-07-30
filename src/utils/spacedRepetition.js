/**
 * 间隔重复算法 (简化版 SM-2)
 *
 * quality: 0-5 评分
 *   0 = 完全不记得
 *   1 = 看到答案才想起来
 *   2 = 想了很久才想起来
 *   3 = 想了一会才想起来
 *   4 = 很快想起来，有点犹豫
 *   5 = 马上想起来
 */

/**
 * 计算下次复习时间
 * @param {Object} record - 学习记录
 * @param {number} quality - 评分 0-5
 * @returns {Object} 更新后的记录
 */
export function calculateNextReview(record, quality) {
  let { interval, easeFactor, repetitions } = record

  if (quality < 3) {
    // 忘记了，重置
    repetitions = 0
    interval = 1
  } else {
    // 记住了
    repetitions++

    if (repetitions === 1) {
      interval = 1
    } else if (repetitions === 2) {
      interval = 3
    } else {
      interval = Math.round(interval * easeFactor)
    }
  }

  // 更新难度因子
  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  if (easeFactor < 1.3) easeFactor = 1.3

  // 计算下次复习日期
  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + interval)

  return {
    ...record,
    interval,
    easeFactor,
    repetitions,
    dueDate: dueDate.toISOString(),
    lastReview: new Date().toISOString(),
    quality
  }
}

/**
 * 获取今日需要复习的字
 * @param {Array} reviewList - 所有已学习的字记录
 * @returns {Array} 今日需要复习的字
 */
export function getTodayReviewList(reviewList) {
  const today = new Date()
  today.setHours(23, 59, 59, 999)

  return reviewList.filter(record => {
    if (!record.dueDate) return true
    return new Date(record.dueDate) <= today
  })
}

/**
 * 初始化一个字的学习记录
 * @param {string} charId - 字的ID
 * @returns {Object} 初始学习记录
 */
export function initCharRecord(charId) {
  return {
    id: charId,
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    dueDate: new Date().toISOString(),
    lastReview: null,
    quality: null,
    learnedAt: new Date().toISOString()
  }
}
