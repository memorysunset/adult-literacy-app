// 生成助记识字卡片图片
// 每张图包含: 场景图标 + 大字 + 拼音 + 释义 + 例词
// 输出: src/pages-sub/images/static/mnemonic/c001.png ~ c216.png

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const { charLibrary } = require('../src/data/chars.js');
const { scenes } = require('../src/data/scenes.js');

const sceneMap = {};
scenes.forEach(s => { sceneMap[s.id] = s; });

const OUTPUT_DIR = path.join(__dirname, '..', 'src', 'pages-sub', 'images', 'static', 'mnemonic');
const MAP_PATH = path.join(__dirname, '..', 'src', 'data', 'mnemonic-map.js');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const SIZE = 600;

// 生成SVG卡片
function makeSVG(char) {
  const scene = sceneMap[char.scenes[0]] || { icon: '📖', color: '#FF6B35' };
  const examples = (char.examples || []).slice(0, 3).join('  ');

  // 转义特殊字符
  const escPinyin = escapeXML(char.pinyin);
  const escMeaning = escapeXML(char.meaning);
  const escExamples = escapeXML(examples);

  return `<svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#FFFBF7"/>
    </linearGradient>
  </defs>

  <!-- 背景 -->
  <rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>

  <!-- 顶部彩条 -->
  <rect x="0" y="0" width="${SIZE}" height="12" fill="${scene.color}"/>

  <!-- 边框 -->
  <rect x="6" y="6" width="${SIZE - 12}" height="${SIZE - 12}" fill="none" stroke="${scene.color}" stroke-width="4" rx="24" ry="24"/>

  <!-- 场景图标 -->
  <text x="${SIZE / 2}" y="80" font-size="56" text-anchor="middle" font-family="Segoe UI Emoji, Apple Color Emoji, sans-serif">${scene.icon}</text>

  <!-- 拼音 -->
  <text x="${SIZE / 2}" y="150" font-size="42" text-anchor="middle" font-family="Microsoft YaHei, SimHei, sans-serif" fill="${scene.color}" font-weight="bold">${escPinyin}</text>

  <!-- 大字 -->
  <text x="${SIZE / 2}" y="360" font-size="${char.char.length > 2 ? 180 : 260}" text-anchor="middle" font-family="Microsoft YaHei, SimHei, sans-serif" fill="#222222" font-weight="bold">${escapeXML(char.char)}</text>

  <!-- 分隔线 -->
  <line x1="120" y1="420" x2="${SIZE - 120}" y2="420" stroke="#EEEEEE" stroke-width="2"/>

  <!-- 释义 -->
  <text x="${SIZE / 2}" y="470" font-size="32" text-anchor="middle" font-family="Microsoft YaHei, SimHei, sans-serif" fill="#666666">${escMeaning}</text>

  <!-- 例词 -->
  <text x="${SIZE / 2}" y="525" font-size="28" text-anchor="middle" font-family="Microsoft YaHei, SimHei, sans-serif" fill="#999999">${escExamples}</text>

  <!-- 底部ID -->
  <text x="${SIZE / 2}" y="575" font-size="20" text-anchor="middle" font-family="Arial, sans-serif" fill="#CCCCCC">${char.id}</text>
</svg>`;
}

function escapeXML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function generateAll() {
  console.log(`开始生成 ${charLibrary.length} 张助记卡片...`);

  const map = {};
  let count = 0;

  for (const char of charLibrary) {
    try {
      const svg = makeSVG(char);
      const filename = `${char.id}.png`;
      const outputPath = path.join(OUTPUT_DIR, filename);

      await sharp(Buffer.from(svg))
        .resize(SIZE, SIZE)
        .png()
        .toFile(outputPath);

      map[char.id] = filename;
      count++;

      if (count % 20 === 0) {
        console.log(`已生成 ${count}/${charLibrary.length}`);
      }
    } catch (err) {
      console.error(`生成 ${char.id} (${char.char}) 失败:`, err.message);
    }
  }

  // 生成映射文件
  const mapContent = `// 助记图片映射表
// 由 scripts/generate-mnemonic.js 自动生成
export default ${JSON.stringify(map, null, 2)}
`;
  fs.writeFileSync(MAP_PATH, mapContent);

  console.log(`\n✓ 成功生成 ${count} 张助记图片`);
  console.log(`图片位置: ${OUTPUT_DIR}`);
  console.log(`映射文件: ${MAP_PATH}`);
}

generateAll().catch(err => {
  console.error('生成失败:', err);
  process.exit(1);
});
