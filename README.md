# 🌸 拾光手记 (Time Notes)

一款可爱卡通风格的桌面电子日记本 & 手账本应用。使用 Electron 构建，支持 Windows、macOS 和 Linux。

> 拾起生活里细碎美好的时光，温暖又有纪念意义 ✨

## ✨ 功能特性

### 📔 电子日记
- 📅 日历视图，快速浏览和跳转日期
- ✏️ 富文本编辑器（加粗、颜色、列表、链接、图片等）
- 🖼️ 图片插入 & **拖拽调整大小**
- 😊 心情 & 🌤️ 天气记录
- 📄 **12 种纸张质感**（每页可单独设置）
- 💾 自动保存

### 🎨 手账本（数字剪贴簿）
- 🧸 6 大类 emoji 贴纸库
- 📷 **支持导入自定义图片贴纸**
- 📝 可编辑文字（自定义颜色和大小）
- 🖼️ 多种柔和背景色
- 📑 多页管理（创建、切换、删除）
- 拖拽、旋转、缩放贴纸

### ⚙️ 个性化设置
- 🎨 5 种主题配色（粉色、紫色、蓝色、绿色、橙色）
- 📄 12 种纸张质感（逐页设置 + 全局默认）
- 🔤 字号调整 · ✨ 背景圆点 · 🎀 浮动装饰

## 🚀 快速开始

```bash
cd time-notes
npm install
npm start
```

> 需要 [Node.js](https://nodejs.org/) 16+

## 📦 打包发布

本项目使用 `electron-builder` 进行打包，支持编译为 macOS 和 Windows 桌面安装包。

```bash
# 打包 macOS 版本 (.dmg, .zip)
npm run build:mac

# 打包 Windows 版本 (安装包, 绿色免安装版)
npm run build:win

# 打包当前系统对应的版本
npm run dist
```

打包完成后，安装包会生成在主目录下的 `release/` 文件夹中。

## 📁 项目结构

```
time-notes/
├── main.js          # Electron 主进程
├── preload.js       # IPC 桥接
├── index.html       # 应用页面
├── css/styles.css   # 样式
├── js/app.js        # 应用逻辑
└── package.json
```

## 💾 数据存储

所有数据保存在本地，不会上传到任何服务器：

| 系统 | 路径 |
|------|------|
| macOS | `~/Library/Application Support/floral-notes/cute-diary-data/` |
| Windows | `%APPDATA%\floral-notes\cute-diary-data\` |
| Linux | `~/.config/floral-notes/cute-diary-data/` |

## 🛠️ 技术栈

**Electron** · **Quill.js** · **Fabric.js** · **Vanilla CSS**

## 🤝 贡献

欢迎提交 PR 或 Issue！如果觉得好用，请给项目一个 ⭐

## 📝 作者

**MrQ**

## 📄 License

MIT
