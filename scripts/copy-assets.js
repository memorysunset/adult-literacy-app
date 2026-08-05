// 构建后自动复制音频和图片文件到分包目录
const fs = require('fs');
const path = require('path');

// 复制目录下的所有文件
function copyDir(srcDir, destDir, ext) {
  if (!fs.existsSync(srcDir)) {
    console.log(`跳过（源目录不存在）: ${srcDir}`);
    return 0;
  }

  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const files = fs.readdirSync(srcDir).filter(f => !ext || f.endsWith(ext));
  files.forEach(file => {
    const srcPath = path.join(srcDir, file);
    const destPath = path.join(destDir, file);
    fs.copyFileSync(srcPath, destPath);
  });

  return files.length;
}

// 复制音频
const audioSrc = path.join(__dirname, '..', 'src', 'pages-sub', 'audio', 'static', 'audio');
const audioDest = path.join(__dirname, '..', 'dist', 'dev', 'mp-weixin', 'pages-sub', 'audio', 'static', 'audio');
const audioCount = copyDir(audioSrc, audioDest, '.mp3');
console.log(`✓ 已复制 ${audioCount} 个音频文件`);

// 复制图片
const imgSrc = path.join(__dirname, '..', 'src', 'pages-sub', 'images', 'static', 'mnemonic');
const imgDest = path.join(__dirname, '..', 'dist', 'dev', 'mp-weixin', 'pages-sub', 'images', 'static', 'mnemonic');
const imgCount = copyDir(imgSrc, imgDest, '.png');
console.log(`✓ 已复制 ${imgCount} 个助记图片`);
