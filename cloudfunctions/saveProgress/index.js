// 云函数：保存学习进度
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const { learnedChars, totalStudyDays, lastStudyDate } = event

  try {
    // 查找用户
    const userRes = await db.collection('users').where({
      openid: openid
    }).get()

    if (userRes.data.length === 0) {
      // 用户不存在，创建
      await db.collection('users').add({
        data: {
          openid: openid,
          learnedChars: learnedChars || [],
          totalStudyDays: totalStudyDays || 0,
          lastStudyDate: lastStudyDate,
          createdAt: db.serverDate(),
          updatedAt: db.serverDate()
        }
      })
    } else {
      // 更新
      await db.collection('users').where({
        openid: openid
      }).update({
        data: {
          learnedChars: learnedChars || [],
          totalStudyDays: totalStudyDays || 0,
          lastStudyDate: lastStudyDate,
          updatedAt: db.serverDate()
        }
      })
    }

    return { success: true }
  } catch (err) {
    console.error('保存失败:', err)
    return { success: false, error: err.message }
  }
}
