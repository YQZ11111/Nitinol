# Nitinol 涅缇诺

<p align="center">
  <img src="./public/images/favicon.png" alt="Nitinol Logo" width="120" />
</p>

<p align="center">
  <b>智能医疗助理平台 | Smart Medical Assistant Platform</b>
</p>

<p align="center">
  <a href="https://vuejs.org/" target="_blank"><img src="https://img.shields.io/badge/Vue-3.5+-4FC08D?logo=vue.js" alt="Vue 3.5+"></a>
  <a href="https://www.typescriptlang.org/" target="_blank"><img src="https://img.shields.io/badge/TypeScript-5.9+-3178C6?logo=typescript" alt="TypeScript 5.9+"></a>
  <a href="https://tailwindcss.com/" target="_blank"><img src="https://img.shields.io/badge/Tailwind-4.2+-06B6D4?logo=tailwindcss" alt="Tailwind CSS 4.2+"></a>
  <a href="https://vitejs.dev/" target="_blank"><img src="https://img.shields.io/badge/Vite-7.3+-646CFF?logo=vite" alt="Vite 7.3+"></a>
</p>

---

## 📖 简介 | Introduction

**Nitinol (涅缇诺)** 是一个现代化的智能医疗助理平台，旨在通过 AI 技术让就医更简单，让健康触手可及。

**Nitinol** is a modern smart medical assistant platform that aims to make healthcare simpler and health within reach through AI technology.

### ✨ 核心功能 | Core Features

- 🤖 **AI 智能问诊** | AI-Powered Medical Consultation
  - 多模式对话（普通、老年人、儿童、旅行者等）
  - Multi-mode conversations (General, Elderly, Children, Traveler, etc.)

- 📅 **预约挂号** | Appointment Booking
  - 在线预约医院、科室、医生
  - Online booking for hospitals, departments, and doctors

- 📋 **健康档案** | Health Records
  - 个人病例管理、用药提醒、预约管理
  - Personal medical records, medication reminders, appointment management

- 🏥 **医院导航** | Hospital Navigation
  - 附近医院查询、科室介绍、医生信息
  - Nearby hospital search, department info, doctor profiles

- 🆘 **紧急救助** | Emergency Assistance
  - 24小时紧急救助通道
  - 24/7 emergency assistance channel

---

## 🚀 快速开始 | Quick Start

### 环境要求 | Requirements

- **Node.js**: ^20.19.0 || >=22.12.0
- **pnpm**: >=8.0.0

### 安装 | Installation

```bash
# 克隆仓库 | Clone repository
git clone <repository-url>
cd Nitinol

# 安装依赖 | Install dependencies
pnpm install

# 启动开发服务器 | Start dev server
pnpm dev

# 构建生产版本 | Build for production
pnpm build
```

### 开发命令 | Scripts

| 命令              | 说明           | Description              |
| ----------------- | -------------- | ------------------------ |
| `pnpm dev`        | 启动开发服务器 | Start development server |
| `pnpm build`      | 构建生产版本   | Build for production     |
| `pnpm preview`    | 预览生产构建   | Preview production build |
| `pnpm lint`       | 运行代码检查   | Run linting              |
| `pnpm format`     | 格式化代码     | Format code              |
| `pnpm type-check` | 类型检查       | Type checking            |

---

## 🏗️ 技术栈 | Tech Stack

### 前端框架 | Frontend Framework

- [Vue 3.5+](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Vue Router 5](https://router.vuejs.org/) - 官方路由管理
- [Pinia 3](https://pinia.vuejs.org/) - 状态管理

### 开发工具 | Development Tools

- [TypeScript 5.9+](https://www.typescriptlang.org/) - 类型安全的 JavaScript
- [Vite 7.3+](https://vitejs.dev/) - 下一代前端构建工具
- [Tailwind CSS 4.2+](https://tailwindcss.com/) - 实用优先的 CSS 框架
- [DaisyUI 5](https://daisyui.com/) - Tailwind CSS 组件库

### UI 组件 | UI Components

- [Swiper 12](https://swiperjs.com/) - 触摸滑块
- [ECharts 6](https://echarts.apache.org/) - 数据可视化图表

### 代码质量 | Code Quality

- [ESLint](https://eslint.org/) - 代码检查
- [Prettier](https://prettier.io/) - 代码格式化
- [Oxlint](https://oxc-project.github.io/oxlint/) - 高性能 JavaScript 检查器

---

## 📁 项目结构 | Project Structure

```
Nitinol/
├── public/                 # 静态资源 | Static assets
├── src/
│   ├── assets/            # 样式和资源 | Styles and assets
│   │   ├── main.css       # 全局样式
│   │   └── tailwind.css   # Tailwind 配置
│   ├── components/        # 组件 | Components
│   │   ├── header.vue     # 顶部导航
│   │   ├── NiAvatar.vue   # AI 头像组件
│   │   └── DoubleWave.vue # 波浪动画
│   ├── composables/       # 组合式函数 | Composables
│   │   └── useI18n.ts     # 国际化
│   ├── locales/           # 国际化文件 | i18n
│   │   ├── zh.ts          # 中文
│   │   └── en.ts          # English
│   ├── router/            # 路由配置 | Router
│   │   └── index.ts
│   ├── views/             # 页面视图 | Views
│   │   ├── home/          # 首页
│   │   ├── ai/            # AI 对话
│   │   ├── appointment/   # 预约挂号
│   │   ├── profile/       # 个人中心
│   │   ├── about/         # 关于我们
│   │   └── login/         # 登录
│   ├── App.vue            # 根组件
│   └── main.ts            # 入口文件
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🎨 设计特点 | Design Features

- 🌓 **深色/浅色模式** | Dark/Light Mode
  - 支持自动切换和手动切换
  - Auto and manual switching support

- 📱 **响应式设计** | Responsive Design
  - 适配桌面端和移动端
  - Desktop and mobile friendly

- 🌐 **国际化支持** | Internationalization
  - 中英文双语支持
  - Chinese and English support

- 🎭 **毛玻璃效果** | Glassmorphism
  - 现代化的视觉设计
  - Modern visual design

---

## 🔧 配置说明 | Configuration

### 模拟账号 | Demo Account

```
手机号 | Phone: 18379990015
密码 | Password: 123456
```

### 开发配置 | Development Config

项目使用 Vite 进行构建，主要配置在 `vite.config.ts` 中。

The project uses Vite for building, with main configuration in `vite.config.ts`.

---

## 🤝 贡献 | Contributing

欢迎提交 Issue 和 Pull Request！

Issues and Pull Requests are welcome!

---

## 📄 许可证 | License

[MIT](LICENSE)

---

<p align="center">
  <b>© 2026 Nitinol. All rights reserved.</b>
</p>

<p align="center">
  致力于人类健康的弹性回归 | Dedicated to the Resilient Return of Human Health
</p>
