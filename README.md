# 识字学堂 - 成人识字学习小程序

帮助40岁以上没有系统上过学的成年人学习常用汉字的微信小程序。

## 功能特点

### 📚 生活场景学习
- 8个生活场景：看病就医、坐车出行、超市购物、看通知、手机操作、认路标牌、家人称呼、时间日期
- 216个常用汉字，每个字都有读音、释义、例词

### 🎯 智能复习
- 基于SM-2间隔重复算法
- 自动安排复习时间，记得牢的字复习间隔长，不熟的字复习间隔短

### ✏️ 手写练习
- 田字格练习写字
- 可显示/隐藏参考字
- 支持清除重写

### 📷 拍照识字
- 对着文字拍照，自动识别
- 识别出的字可以一键加入学习

### 👨‍👩‍👧‍👦 家人绑定
- 生成绑定码，让家人看到学习进度
- 发送鼓励消息

## 技术栈

- **前端框架**: uni-app (Vue 3 + Vite)
- **状态管理**: Vuex 4
- **后端**: 微信云开发
- **数据库**: 云数据库
- **OCR**: 微信OCR API

## 项目结构

```
adult-literacy-app/
├── src/
│   ├── components/          # 公共组件
│   │   ├── char-card/       # 汉字卡片
│   │   ├── scene-card/      # 场景卡片
│   │   ├── progress-bar/    # 进度条
│   │   ├── audio-btn/       # 音频按钮
│   │   └── write-canvas/    # 练字画布
│   ├── pages/               # 页面
│   │   ├── index/           # 首页
│   │   ├── assess/          # 测评
│   │   ├── scene/           # 场景
│   │   ├── learn/           # 学习
│   │   ├── review/          # 复习
│   │   ├── profile/         # 我的
│   │   ├── write/           # 练字
│   │   ├── tutorial/        # 引导
│   │   ├── ocr/             # 拍照识字
│   │   ├── family/          # 家人绑定
│   │   └── settings/        # 设置
│   ├── store/               # Vuex状态管理
│   ├── utils/               # 工具函数
│   │   ├── cloud.js         # 云开发服务
│   │   ├── spacedRepetition.js  # 间隔重复算法
│   │   └── audio.js         # 音频播放
│   ├── data/                # 数据
│   │   ├── chars.js         # 字库(216字)
│   │   └── scenes.js        # 场景定义
│   └── static/              # 静态资源
│       ├── tab/             # TabBar图标
│       └── audio/           # 音频文件
├── cloudfunctions/          # 云函数
│   ├── login/               # 登录
│   ├── saveProgress/        # 保存进度
│   ├── getReviewList/       # 获取复习列表
│   ├── getOpenid/           # 获取openid
│   └── ocrRecognize/        # OCR识别
├── scripts/                 # 脚本
│   └── generate-icons.js    # 生成图标
└── README.md
```

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 生成TabBar图标
```bash
npm run generate-icons
```

### 3. 配置小程序
1. 注册微信小程序账号，获取 AppID
2. 编辑 `src/manifest.json`，填入你的 AppID
3. 开通云开发，获取云环境ID
4. 编辑 `src/utils/cloud.js`，替换 `your-env-id`

### 4. 运行
```bash
npm run dev:mp-weixin
```

### 5. 上传云函数
在微信开发者工具中，右键 `cloudfunctions` 下的每个文件夹，选择「上传并部署：云端安装依赖」

### 6. 准备音频文件
在 `static/audio/` 目录下放入216个mp3文件：
- 命名：c001.mp3 ~ c216.mp3
- 内容：每个字的普通话读音

## 适老化设计

- ✅ 大字体（最小28rpx）
- ✅ 大按钮（高度110rpx）
- ✅ 高对比度配色
- ✅ 语音优先交互
- ✅ 简单明了的操作流程
- ✅ 田字格手写练习

## 字库说明

共216个汉字，分3个难度等级：
- **Level 1** (基础): 单字，如：病、医、车、买
- **Level 2** (常用): 词语，如：挂号、地铁、付款
- **Level 3** (进阶): 短语，如：挂号单、小心地滑

## License

MIT
