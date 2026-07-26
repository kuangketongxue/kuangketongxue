# 个人状态展示+作品集网站 — 产品简报

> 创建日期：2026-07-22 | 状态：草稿

---

## 1. 产品名称

**候选名：**
1. **狂客数字花园**（Digital Garden）— 延续现有品牌"狂客同学"
2. **LifeOS** — 强调生活操作系统概念
3. **狂客同学**（kuangketongxue）— 直接用用户名，简洁

**推荐：狂客数字花园**（品牌延续 + 概念清晰）

## 2. 一句话描述

一个面向所有人的个人品牌+内容聚合网站，展示技术影响力、吸引合作机会，并通过博客/文章 SEO 引流。

## 3. 目标用户

- **主要用户**：潜在雇主、合作方、技术同行
- **核心场景**：
  - 展示技术能力和项目成果（个人品牌）
  - 发布技术文章/教程（内容聚合 + SEO 引流）
  - 吸引工作机会和商业合作
  - 建立行业影响力

## 4. 核心功能（不超过 5 个）

1. **个人品牌展示** — 技术能力、项目成果、经历背景（让人想和你合作）
2. **项目展示** — 30+ 个项目的卡片式展示（含链接、技术栈、数据）
3. **博客/文章** — 技术教程、产品实践分享（SEO 引流）
4. **内容聚合** — AI 资讯、学习资源、工具推荐
5. **联系/合作** — 清晰的联系方式和合作入口

## 5. 技术选型

| 层级 | 技术 | 理由 |
|------|------|------|
| 前端 | Next.js + React + TypeScript | 现有技术栈，SSR/SSG 支持 SEO |
| 样式 | Tailwind CSS | 快速开发，暗色主题友好 |
| 部署 | **Cloudflare Pages** | 免费、全球 CDN、自动 SSL、无需 ICP |
| 内容 | MDX + 静态 JSON | 文章用 MDX，数据用 JSON |
| 域名 | 默认 pages.dev | 后续可绑定自定义域名 |

## 6. 竞品参考

| 站点 | 特点 | 差异化 |
|------|------|--------|
| [kuangketongxue.pages.dev](https://kuangketongxue.pages.dev/) | 现有站点，暗色赛博风 | 增强博客+SEO+项目数据 |
| [Josh Comeau](https://www.joshwcomeau.com/) | 技术博客+项目展示 | 我们更强调"产品化"和"卖货" |
| [Tanner Linsley](https://tannerlinsley.com/) | 个人品牌+教程 | 我们加入中文生态+AI 工具 |

## 7. 开发计划（Phase）

### Phase 1：MVP（品牌+项目）
- [ ] 项目初始化（Next.js + Tailwind）
- [ ] 个人品牌首页（技术能力+经历）
- [ ] 项目展示（30+ 项目卡片，数据驱动）
- [ ] 暗色主题 + 响应式

### Phase 2：内容聚合
- [ ] 博客系统（MDX）
- [ ] 文章列表 + 标签
- [ ] SEO 优化（meta + sitemap）

### Phase 3：增强
- [ ] 统计数据（GitHub API 自动同步）
- [ ] RSS 订阅
- [ ] 自定义域名绑定

## 8. 部署策略

- **平台**：Cloudflare Pages（已有 kuangketongxue.pages.dev）
- **流程**：GitHub → Cloudflare 自动部署
- **分支策略**：main 自动部署，feat 分支预览

## 9. 资源

- **GitHub**：@kuangketongxue（30+ 仓库）
- **Cloudflare**：已有 pages.dev 站点
- **无域名/服务器**：不需要（Cloudflare Pages 免费托管）

---

## 下一步

1. 确认产品名称
2. 创建 GitHub 仓库
3. 初始化 Next.js 项目
4. 开始 Phase 1 开发
