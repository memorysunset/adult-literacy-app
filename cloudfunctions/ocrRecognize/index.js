// 云函数：OCR文字识别
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { imageUrl } = event

  try {
    // 使用微信OCR API识别印刷体文字
    const result = await cloud.openapi.ocr.printedText({
      imgUrl: imageUrl,
      type: '1' // 1=印刷体
    })

    // 提取识别的文字
    let text = ''
    if (result && result.items) {
      text = result.items.map(item => item.text).join('')
    }

    return {
      success: true,
      text: text,
      items: result.items || []
    }
  } catch (err) {
    console.error('OCR识别失败:', err)

    // 如果OCR API不可用，返回模拟结果
    return {
      success: false,
      text: '',
      error: err.message,
      mock: true
    }
  }
}
