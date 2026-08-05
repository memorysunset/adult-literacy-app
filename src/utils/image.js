// 助记图片工具

// 静态映射表，由 import-mnemonic.js 脚本生成
// 格式: { 'c001': 'c001.png', 'c002': 'c002.jpg', ... }
import imageMapData from '../data/mnemonic-map.js'

/**
 * 获取助记图片路径
 * @param {string} charId - 字的ID (如 'c001')
 * @returns {string} 图片路径
 */
export function getMnemonicImage(charId) {
  // 优先用映射表里的真实文件名
  if (imageMapData[charId]) {
    return `/pages-sub/images/static/mnemonic/${imageMapData[charId]}`
  }

  // 默认用png
  return `/pages-sub/images/static/mnemonic/${charId}.png`
}

/**
 * 检查是否有助记图片
 */
export function hasMnemonicImage(charId) {
  return !!imageMapData[charId]
}
