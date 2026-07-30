// 构建后自动复制音频文件到分包目录
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'src', 'pages-sub', 'audio', 'static', 'audio');
const destDir = path.join(__dirname, '..', 'dist', 'dev', 'mp-weixin', 'pages-sub', 'audio', 'static', 'audio');

// 确保目标目录存在
if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

// 复制所有mp3文件
const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.mp3'));
files.forEach(file => {
  const srcPath = path.join(srcDir, file);
  const destPath = path.join(destDir, file);
  fs.copyFileSync(srcPath, destPath);
});

console.log(`✓ 已复制 ${files.length} 个音频文件到分包目录`);
