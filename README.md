# XhsBeautify 🌸

> 美化你的小红书浏览体验 / Beautify your Xiaohongshu experience

参照 [BewlyBewly](https://github.com/hakadao/BewlyBewly) 的技术架构，基于 Vue 3 + Vite + UnoCSS + WebExtension API 构建的小红书浏览器扩展。

---

## 功能 Features

| 功能 | 说明 |
|------|------|
| 🚫 过滤广告/推广笔记 | 自动隐藏含广告标签的笔记 |
| 🔍 关键词过滤 | 根据自定义关键词隐藏标题匹配的笔记 |
| 👤 用户屏蔽 | 隐藏指定用户昵称发布的所有笔记 |
| ✨ 简洁模式 | 隐藏登录引导、App 下载浮层等干扰元素 |
| 🔴 角标计数 | 扩展图标显示本次已过滤的笔记数量 |

---

## 技术栈 Tech Stack

- **Vue 3** + Composition API
- **Vite 5**（popup 构建）
- **tsup** （background service worker 构建）
- **UnoCSS** （popup 样式）
- **webextension-polyfill** （浏览器 API 兼容层）
- **Manifest V3**，支持 Chrome / Edge

---

## 开发 Development

### 依赖安装

```bash
pnpm install
```

### 开发模式（热更新）

```bash
pnpm dev
# 输出到 extension/ 目录
```

### 生产构建

```bash
pnpm build
```

### 加载扩展

1. 打开 `chrome://extensions/`
2. 开启**开发者模式**
3. 点击**加载已解压的扩展程序**
4. 选择项目根目录下的 `extension/` 文件夹

---

## 项目结构

```
XhsBeautify/
├── scripts/               # 构建脚本
│   ├── utils.ts           # 路径/环境变量工具
│   ├── manifest.ts        # 写入 manifest.json
│   └── prepare.ts         # 预构建（stub HTML / copy assets）
├── src/
│   ├── manifest.ts        # 扩展清单定义
│   ├── background/        # Service Worker
│   ├── contentScripts/    # 注入小红书页面的脚本
│   │   └── index.ts       # 主过滤逻辑 + MutationObserver
│   ├── popup/             # 扩展弹出设置面板
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── Popup.vue      # 设置 UI
│   └── styles/
│       └── content.scss   # 注入页面的样式
├── assets/                # 扩展资源（图标等）
├── vite.config.ts         # Popup 构建配置
├── vite.config.content.ts # Content Script 构建配置
├── tsup.config.ts         # Background 构建配置
└── unocss.config.ts
```

---

## 为什么是独立项目而非 fork BewlyBewly？

BewlyBewly 深度耦合了 B 站的 API、DOM 结构和路由逻辑。小红书有完全不同的页面结构和 API，重新搭建更清晰、可维护性更好。两个项目共享相同的技术栈和构建模式。

---

## License

MIT
