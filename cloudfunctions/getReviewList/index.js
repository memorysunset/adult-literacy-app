// 云函数：获取复习列表
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    const userRes = await db.collection('users').where({
      openid: openid
    }).get()

    if (userRes.data.length === 0) {
      return {
        learnedChars: [],
        totalStudyDays: 0,
        lastStudyDate: null
      }
    }

    const user = userRes.data[0]
    return {
      learnedChars: user.learnedChars || [],
      totalStudyDays: user.totalStudyDays || 0,
      lastStudyDate: user.lastStudyDate
    }
  } catch (err) {
    console.error('获取复习列表失败:', err)
    return {
      learnedChars: [],
      error: err.message
    }
  }
}
