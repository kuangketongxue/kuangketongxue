# 狂客同学 — 数字花园

> 高七复读生 · AI 技术实践者 · 目标 675 分冲清华
> 用第一性原理拆解问题，用 AI 工具构建产品

## 简介

这是我的个人自我介绍网站，完全以 AI 辅助开发（Claude Code / Codex）构建。纯静态 HTML/CSS/JS，零依赖，部署到 Cloudflare Pages。

## 技术栈

- **零依赖**：纯静态 HTML + CSS + JavaScript，不依赖任何构建工具或框架
- **部署**：Cloudflare Pages（`npx wrangler@3 pages deploy`）
- **功能**：双语切换（中/英）、双主题（深色/浅色）、GitHub API 动态项目同步

## 快速开始

```bash
# 克隆
git clone https://github.com/kuangketongxue/personal-site.git

# 直接用浏览器打开
open index.html

# 或本地启动一个简单服务器
python3 -m http.server 8000
```

## 部署

```bash
# 安装 wrangler（如果还没有）
npm install -g wrangler

# 部署到 Cloudflare Pages
CLOUDFLARE_API_TOKEN="你的token" npx wrangler@3 pages deploy . --project-name=kuangketongxue
```

## 文件结构

```
personal-site/
├── index.html          # 主页面（单页应用）
├── style.css           # 样式表（暗黑电影感主题）
├── images/
│   └── achievements/   # 成就图库（5 张）
├── CLAUDE.md           # AI 协作规则
├── README.md           # 本文件
└── DOMAIN_PLAN.md      # 域名购买计划
```

## 联系

- 邮箱：kuangketongxue@gmail.com
- GitHub：[@kuangketongxue](https://github.com/kuangketongxue)
