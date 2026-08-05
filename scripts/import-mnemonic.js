// 从飞书导出的Excel文件提取助记图片
// 用法: node scripts/import-mnemonic.js <excel文件路径>
//
// Excel表格要求:
// - 一列是字ID (c001, c002...) 或字本身 (病, 医...)
// - 另一列是图片(附件)
//
// 脚本会:
// 1. 读取Excel表格数据
// 2. 提取图片
// 3. 按行匹配图片到字ID
// 4. 重命名并复制到 mnemonic 目录

const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const XLSX = require('xlsx');

// 字库映射: 字 -> 字ID
const charLibrary = require('../src/data/chars.js');
const charToId = {};
const idToChar = {};
charLibrary.charLibrary.forEach(c => {
  charToId[c.char] = c.id;
  idToChar[c.id] = c.char;
});

function main() {
  const excelPath = process.argv[2];
  if (!excelPath) {
    console.log('用法: node scripts/import-mnemonic.js <excel文件路径>');
    console.log('示例: node scripts/import-mnemonic.js "D:/downloads/助记图片.xlsx"');
    process.exit(1);
  }

  if (!fs.existsSync(excelPath)) {
    console.error(`错误: 找不到文件 ${excelPath}`);
    process.exit(1);
  }

  console.log(`正在处理: ${excelPath}`);

  // 1. 读取Excel表格数据
  const workbook = XLSX.readFile(excelPath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  console.log(`表格共 ${rows.length} 行`);

  // 找到字ID列和字列
  let idCol = -1;
  let charCol = -1;
  let imageCol = -1;

  // 检查表头
  if (rows.length > 0) {
    const header = rows[0];
    header.forEach((cell, i) => {
      const text = String(cell).trim();
      if (/^c\d{3}$/i.test(text) || text.includes('ID') || text.includes('编号') || text.includes('id')) {
        idCol = i;
      }
      if (text.includes('字') && !text.includes('ID') && !text.includes('图片')) {
        charCol = i;
      }
      if (text.includes('图') || text.includes('附件') || text.includes(' mnemonic')) {
        imageCol = i;
      }
    });
  }

  // 如果没找到ID列，尝试在第一行数据里找
  if (idCol === -1) {
    for (let r = rows.length > 1 ? 1 : 0; r < rows.length; r++) {
      const row = rows[r];
      for (let i = 0; i < row.length; i++) {
        if (/^c\d{3}$/i.test(String(row[i]).trim())) {
          idCol = i;
          break;
        }
      }
      if (idCol !== -1) break;
    }
  }

  console.log(`字ID列: ${idCol >= 0 ? idCol : '未找到'}, 字列: ${charCol >= 0 ? charCol : '未找到'}`);

  // 2. 用adm-zip打开xlsx提取图片和图片位置信息
  const zip = new AdmZip(excelPath);

  // 提取所有图片
  const mediaEntries = zip.getEntries().filter(e => e.entryName.startsWith('xl/media/'));
  console.log(`找到 ${mediaEntries.length} 张图片`);

  // 解析 drawing关系: rId -> 图片文件
  const drawingRelsEntries = zip.getEntries().filter(e => e.entryName.includes('drawings/') && e.entryName.endsWith('.rels'));

  const rIdToImage = {};
  drawingRelsEntries.forEach(entry => {
    const content = entry.getData().toString('utf8');
    const matches = content.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g);
    for (const match of matches) {
      const rId = match[1];
      let target = match[2];
      // 转成 xl/media/ 开头
      if (target.startsWith('../')) {
        target = 'xl/' + target.replace('../', '');
      } else if (!target.startsWith('xl/')) {
        target = 'xl/drawings/' + target;
      }
      rIdToImage[rId] = target;
    }
  });

  // 解析drawing XML: 行 -> rId
  const drawingEntries = zip.getEntries().filter(e => e.entryName.startsWith('xl/drawings/') && e.entryName.endsWith('.xml'));

  const rowToImage = {}; // rowNumber -> imagePath
  drawingEntries.forEach(entry => {
    const content = entry.getData().toString('utf8');
    // 匹配每个anchor
    const anchorRegex = /<xdr:(?:twoCellAnchor|oneCellAnchor|absoluteAnchor)[\s\S]*?<\/xdr:(?:twoCellAnchor|oneCellAnchor|absoluteAnchor)>/g;
    let anchorMatch;
    while ((anchorMatch = anchorRegex.exec(content)) !== null) {
      const anchor = anchorMatch[0];
      // 获取from的row
      const rowMatch = anchor.match(/<xdr:from>[\s\S]*?<xdr:row>(\d+)<\/xdr:row>/);
      // 获取embed的rId
      const embedMatch = anchor.match(/r:embed="([^"]+)"/);

      if (rowMatch && embedMatch) {
        const row = parseInt(rowMatch[1]);
        const rId = embedMatch[1];
        const imagePath = rIdToImage[rId];
        if (imagePath) {
          rowToImage[row] = imagePath;
        }
      }
    }
  });

  console.log(`匹配到 ${Object.keys(rowToImage).length} 个图片位置`);

  // 3. 建立字ID -> 图片 的映射
  const charIdToImage = {};
  let usedSequential = false;

  // 表头之后的行才是数据
  const startRow = (idCol >= 0 || charCol >= 0) ? 1 : 0;

  for (let r = startRow; r < rows.length; r++) {
    const row = rows[r];
    let charId = '';
    let charText = '';

    if (idCol >= 0) {
      charId = String(row[idCol] || '').trim();
    }
    if (charCol >= 0) {
      charText = String(row[charCol] || '').trim();
    }

    // 如果没有ID但有字，通过字找ID
    if (!charId && charText) {
      charId = charToId[charText] || '';
    }

    // 如果还是没有ID，尝试用字
    if (!charId && charText && /^c\d{3}$/i.test(charText)) {
      charId = charText;
    }

    if (!charId) continue;

    // Excel行号(0-based在sheet_to_json里)，但drawing里的row是实际Excel行号(0-based)
    // 表头占1行，所以数据行的Excel行号 = r + startRow
    const excelRow = r; // 数据在sheet里第r行(0-based)，对应Excel的r行
    const imagePath = rowToImage[excelRow];

    if (imagePath) {
      charIdToImage[charId] = imagePath;
    }
  }

  // 如果没有通过表格匹配到，尝试按顺序匹配
  if (Object.keys(charIdToImage).length === 0 && mediaEntries.length > 0) {
    console.log('表格匹配失败，尝试按图片顺序匹配...');
    usedSequential = true;
    const sortedImages = mediaEntries
      .map(e => e.entryName)
      .sort((a, b) => {
        const numA = parseInt(a.match(/(\d+)/)?.[1] || 0);
        const numB = parseInt(b.match(/(\d+)/)?.[1] || 0);
        return numA - numB;
      });

    // 按字库顺序匹配
    charLibrary.charLibrary.forEach((c, i) => {
      if (i < sortedImages.length) {
        charIdToImage[c.id] = sortedImages[i];
      }
    });
  }

  const matchedCount = Object.keys(charIdToImage).length;
  console.log(`成功匹配 ${matchedCount} 个字的图片`);

  if (matchedCount === 0) {
    console.error('错误: 没有匹配到任何图片！');
    console.log('请检查表格格式，确保有字ID列(c001)或字列(病)');
    process.exit(1);
  }

  // 4. 提取图片并复制到mnemonic目录
  const destDir = path.join(__dirname, '..', 'src', 'pages-sub', 'images', 'static', 'mnemonic');
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  let copiedCount = 0;
  const finalMap = {}; // charId -> filename

  for (const [charId, imagePath] of Object.entries(charIdToImage)) {
    try {
      const entry = zip.getEntry(imagePath);
      if (!entry) {
        console.log(`跳过 ${charId}: 找不到图片 ${imagePath}`);
        continue;
      }

      const data = entry.getData();
      // 判断扩展名
      let ext = '.png';
      if (imagePath.endsWith('.jpg') || imagePath.endsWith('.jpeg')) ext = '.jpg';
      else if (imagePath.endsWith('.gif')) ext = '.gif';
      else if (imagePath.endsWith('.bmp')) ext = '.bmp';

      const filename = `${charId}${ext}`;
      const destPath = path.join(destDir, filename);
      fs.writeFileSync(destPath, data);
      finalMap[charId] = filename;
      copiedCount++;
    } catch (err) {
      console.error(`复制 ${charId} 失败:`, err.message);
    }
  }

  // 生成映射文件
  const mapContent = `// 助记图片映射表
// 由 scripts/import-mnemonic.js 自动生成
// 格式: 字ID -> 图片文件名
export default ${JSON.stringify(finalMap, null, 2)}
`;
  const mapPath = path.join(__dirname, '..', 'src', 'data', 'mnemonic-map.js');
  fs.writeFileSync(mapPath, mapContent);

  console.log(`\n✓ 成功导入 ${copiedCount} 张助记图片`);
  console.log(`图片位置: ${destDir}`);
  console.log(`映射文件: ${mapPath}`);

  if (usedSequential) {
    console.log('\n⚠️ 使用的是顺序匹配，请检查图片是否对应正确！');
  }

  // 5. 显示未匹配的字
  const allIds = charLibrary.charLibrary.map(c => c.id);
  const missingIds = allIds.filter(id => !charIdToImage[id]);
  if (missingIds.length > 0) {
    console.log(`\n未匹配的字 (${missingIds.length}个):`);
    missingIds.slice(0, 20).forEach(id => {
      console.log(`  ${id} (${idToChar[id]})`);
    });
    if (missingIds.length > 20) {
      console.log(`  ...还有 ${missingIds.length - 20} 个`);
    }
  }
}

main();
