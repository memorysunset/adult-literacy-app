// 场景定义
export const scenes = [
  {
    id: 'hospital',
    name: '看病就医',
    icon: '🏥',
    description: '去医院看病会用到的字',
    color: '#FF6B6B'
  },
  {
    id: 'transport',
    name: '坐车出行',
    icon: '🚌',
    description: '坐公交、地铁、火车会用到的字',
    color: '#4ECDC4'
  },
  {
    id: 'shopping',
    name: '超市购物',
    icon: '🛒',
    description: '去超市、菜市场买东西会用到的字',
    color: '#45B7D1'
  },
  {
    id: 'notice',
    name: '看通知',
    icon: '📋',
    description: '看通知、公告会用到的字',
    color: '#96CEB4'
  },
  {
    id: 'phone',
    name: '手机操作',
    icon: '📱',
    description: '用手机打电话、发微信会用到的字',
    color: '#FFEAA7'
  },
  {
    id: 'sign',
    name: '认路标牌',
    icon: '✍️',
    description: '看路牌、指示牌会用到的字',
    color: '#DDA0DD'
  },
  {
    id: 'family',
    name: '家人称呼',
    icon: '👨‍👩‍👧‍👦',
    description: '称呼家里人会用到的字',
    color: '#FFB347'
  },
  {
    id: 'time',
    name: '时间日期',
    icon: '🕐',
    description: '说时间、日期会用到的字',
    color: '#87CEEB'
  }
]

/**
 * 获取场景信息
 */
export function getSceneById(id) {
  return scenes.find(s => s.id === id)
}

/**
 * 获取所有场景
 */
export function getAllScenes() {
  return scenes
}
