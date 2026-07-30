// 生成TabBar图标脚本
// 使用canvas绘制简单的图标形状

const fs = require('fs')
const path = require('path')

// 创建简单的PNG图标（使用最小化的PNG格式）
function createSimplePNG(width, height, colorR, colorG, colorB) {
  // 创建一个简单的单色PNG
  // PNG文件格式：签名 + IHDR + IDAT + IEND

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR chunk
  const ihdrData = Buffer.alloc(13)
  ihdrData.writeUInt32BE(width, 0)  // width
  ihdrData.writeUInt32BE(height, 4) // height
  ihdrData.writeUInt8(8, 8)         // bit depth
  ihdrData.writeUInt8(2, 9)         // color type (RGB)
  ihdrData.writeUInt8(0, 10)        // compression
  ihdrData.writeUInt8(0, 11)        // filter
  ihdrData.writeUInt8(0, 12)        // interlace

  const ihdrChunk = createChunk('IHDR', ihdrData)

  // IDAT chunk - 图像数据
  const rawData = Buffer.alloc((width * 3 + 1) * height)
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 3 + 1)
    rawData[rowOffset] = 0 // filter type: None
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 3
      rawData[pixelOffset] = colorR
      rawData[pixelOffset + 1] = colorG
      rawData[pixelOffset + 2] = colorB
    }
  }

  const zlib = require('zlib')
  const compressedData = zlib.deflateSync(rawData)
  const idatChunk = createChunk('IDAT', compressedData)

  // IEND chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk])
}

function createChunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)

  const typeBuffer = Buffer.from(type, 'ascii')

  const crcData = Buffer.concat([typeBuffer, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(crcData), 0)

  return Buffer.concat([length, typeBuffer, data, crc])
}

function crc32(buf) {
  let crc = 0xFFFFFFFF
  for (let i = 0; i < buf.length; i++) {
    crc = crc ^ buf[i]
    for (let j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >>> 1) ^ 0xEDB88320
      } else {
        crc = crc >>> 1
      }
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0
}

// 生成图标
const iconsDir = path.join(__dirname, '..', 'src', 'static', 'tab')
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true })
}

const size = 81

// 灰色图标 (#999999)
const grayR = 0x99, grayG = 0x99, grayB = 0x99
// 橙色图标 (#FF6B35)
const orangeR = 0xFF, orangeG = 0x6B, orangeB = 0x35

const icons = [
  { name: 'home.png', color: [grayR, grayG, grayB] },
  { name: 'home-active.png', color: [orangeR, orangeG, orangeB] },
  { name: 'review.png', color: [grayR, grayG, grayB] },
  { name: 'review-active.png', color: [orangeR, orangeG, orangeB] },
  { name: 'profile.png', color: [grayR, grayG, grayB] },
  { name: 'profile-active.png', color: [orangeR, orangeG, orangeB] }
]

icons.forEach(icon => {
  const png = createSimplePNG(size, size, ...icon.color)
  const filePath = path.join(iconsDir, icon.name)
  fs.writeFileSync(filePath, png)
  console.log(`生成: ${icon.name}`)
})

console.log('\n图标生成完成！')
console.log(`位置: ${iconsDir}`)
