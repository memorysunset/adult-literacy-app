// 云函数：用户登录
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 查找用户
    const userRes = await db.collection('users').where({
      openid: openid
    }).get()

    if (userRes.data.length === 0) {
      // 新用户，创建记录
      await db.collection('users').add({
        data: {
          openid: openid,
          learnedChars: [],
          totalStudyDays: 0,
          lastStudyDate: null,
          createdAt: db.serverDate(),
          updatedAt: db.serverDate()
        }
      })

      return {
        openid: openid,
        isNewUser: true
      }
    }

    return {
      openid: openid,
      isNewUser: false,
      user: userRes.data[0]
    }
  } catch (err) {
    console.error('登录失败:', err)
    return {
      openid: openid,
      error: err.message
    }
  }
}
