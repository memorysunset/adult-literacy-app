// 录音服务器 - 运行后在浏览器打开 http://localhost:3000
// 录音文件会自动保存到 src/static/audio/ 目录

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const AUDIO_DIR = path.join(__dirname, '..', 'src', 'static', 'audio');

// 确保音频目录存在
if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // 保存录音接口
  if (req.method === 'POST' && req.url === '/save') {
    let body = [];
    req.on('data', chunk => body.push(chunk));
    req.on('end', () => {
      try {
        const data = JSON.parse(Buffer.concat(body).toString());
        const { filename, audio } = data; // audio is base64

        const filePath = path.join(AUDIO_DIR, filename);
        const buffer = Buffer.from(audio, 'base64');
        fs.writeFileSync(filePath, buffer);

        console.log(`✓ 已保存: ${filename}`);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, path: filePath }));
      } catch (err) {
        console.error('保存失败:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: err.message }));
      }
    });
    return;
  }

  // 获取已录音文件列表
  if (req.method === 'GET' && req.url === '/list') {
    const files = fs.readdirSync(AUDIO_DIR).filter(f => f.endsWith('.mp3'));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ files }));
    return;
  }

  // 提供HTML页面
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    const htmlPath = path.join(__dirname, 'recorder.html');
    const html = fs.readFileSync(htmlPath, 'utf-8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log('');
  console.log('🎙️  录音服务器已启动！');
  console.log('');
  console.log(`   请在浏览器打开: http://localhost:${PORT}`);
  console.log('');
  console.log(`   录音文件将保存到: ${AUDIO_DIR}`);
  console.log('');
  console.log('   按 Ctrl+C 停止服务器');
  console.log('');

  // 自动打开浏览器
  const { exec } = require('child_process');
  exec(`start http://localhost:${PORT}`);
});
