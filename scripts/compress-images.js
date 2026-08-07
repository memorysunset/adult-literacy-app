// 压缩助记图片，缩小尺寸 + 转 JPG 减小体积
// 输入: src/pages-sub/images/static/mnemonic/*.png
// 输出: 压缩后的图片 + 更新映射文件

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const IMG_DIR = path.join(__dirname, '..', 'src', 'pages-sub', 'images', 'static', 'mnemonic');
const MAP_PATH = path.join(__dirname, '..', 'src', 'data', 'mnemonic-map.js');

const MAX_SIZE = 480;      // 缩到480px（手机显示足够）
const QUALITY = 75;         // JPG质量75（体积小质量还行）

async function compressAll() {
  const files = fs.readdirSync(IMG_DIR).filter(f => /\.(png|jpg|jpeg)$/i.test(f));
  console.log(`开始压缩 ${files.length} 张图片...`);
  console.log(`目标尺寸: ${MAX_SIZE}px, JPG质量: ${QUALITY}`);

  const map = {};
  let count = 0;
  let totalOrig = 0;
  let totalNew = 0;

  for (const file of files) {
    const srcPath = path.join(IMG_DIR, file);
    const charId = path.parse(file).name; // c001

    try {
      const origBuf = fs.readFileSync(srcPath);
      totalOrig += origBuf.length;

      // 用sharp压缩：resize + 转JPG
      const newBuf = await sharp(origBuf)
        .resize(MAX_SIZE, MAX_SIZE, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: QUALITY, progressive: true })
        .toBuffer();

      // 输出为 .jpg（覆盖原png用新jpg）
      const newPath = path.join(IMG_DIR, `${charId}.jpg`);

      // 如果原文件是png且新文件是jpg，删除原png
      if (file.toLowerCase().endsWith('.png') && fs.existsSync(newPath) === false) {
        // 先写jpg
        fs.writeFileSync(newPath, newBuf);
        // 删除原png（避免两个文件）
        if (path.extname(file).toLowerCase() === '.png') {
          fs.unlinkSync(srcPath);
        }
      } else {
        fs.writeFileSync(newPath, newBuf);
      }

      map[charId] = `${charId}.jpg`;
      totalNew += newBuf.length;
      count++;

      if (count % 30 === 0) {
        console.log(`已压缩 ${count}/${files.length}`);
      }
    } catch (err) {
      console.error(`压缩 ${charId} 失败:`, err.message);
      // 失败则保留原文件名
      map[charId] = file;
    }
  }

  // 生成映射文件
  const mapContent = `// 助记图片映射表
// 由 scripts/compress-images.js 自动生成
export default ${JSON.stringify(map, null, 2)}
`;
  fs.writeFileSync(MAP_PATH, mapContent);

  console.log(`\n✓ 压缩完成 ${count} 张`);
  console.log(`原总大小: ${(totalOrig / 1024 / 1024).toFixed(1)} MB`);
  console.log(`压缩后: ${(totalNew / 1024 / 1024).toFixed(1)} MB`);
  console.log(`节省: ${((1 - totalNew / totalOrig) * 100).toFixed(0)}%`);
  console.log(`映射文件: ${MAP_PATH}`);
}

compressAll().catch(err => {
  console.error('压缩失败:', err);
  process.exit(1);
});
