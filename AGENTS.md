# AGENTS.md — kuangketongxue 项目

> 本项目是狂客同学的个人状态展示+作品集网站

---

## 技术栈

- **框架**：Next.js 14 (App Router)
- **语言**：TypeScript
- **样式**：Tailwind CSS
- **部署**：Cloudflare Pages

## 开发命令

```bash
npm install      # 安装依赖
npm run dev      # 本地开发（localhost:3000）
npm run build    # 构建
npm run lint     # 代码检查
```

## 目录约定

```
kuangketongxue/
├── app/                  # Next.js App Router
│   ├── layout.tsx        # 根布局
│   ├── page.tsx          # 首页
│   ├── globals.css       # 全局样式
│   ├── about/            # 关于页
│   ├── projects/         # 项目页
│   ├── timeline/         # 时间线页
│   └── blog/             # 博客页
├── components/           # 可复用组件
│   ├── ui/               # 基础 UI 组件
│   └── sections/          # 页面区块组件
├── lib/                  # 工具函数
├── public/               # 静态资源
│   └── images/           # 图片
├── docs/                 # 文档
│   └── product-brief.md   # 产品简报
├── .github/workflows/    # CI/CD
├── AGENTS.md             # 本文件
├── tailwind.config.ts    # Tailwind 配置
├── tsconfig.json         # TypeScript 配置
└── next.config.js        # Next.js 配置
```

## 代码风格

- 使用 TypeScript 严格模式
- 组件用函数式组件 + Hooks
- 样式用 Tailwind CSS（优先）+ CSS Modules（必要时）
- 命名：组件 PascalCase，函数/variable camelCase
- 文件命名：kebab-case（除组件文件用 PascalCase）

## 红线

- ❌ 不要提交 `.env`、`.env.local`（密钥/Token）
- ❌ 不要提交 `node_modules/`
- ❌ 不要提交 `.next/`（构建产物）
- ❌ 不要在代码中硬编码 API Key/Token
- ❌ 不要跳过测试（写代码同时写测试）

## 部署

- main 分支 → 自动部署到 Cloudflare Pages
- feat 分支 → 预览部署
- 部署域名：kuangketongxue.pages.dev

## 数据

- 项目数据：`data/projects.json`（静态）
- 学习数据：`data/learning.json`（静态）
- 时间线：`data/timeline.json`（静态）
