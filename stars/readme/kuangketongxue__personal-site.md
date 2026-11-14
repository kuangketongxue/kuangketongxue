# 狂客 · 完整版数字档案

> 私有仓库 · 2026-07-06
> 用途：集中狂客所有个人品牌资产，作为后续搭建个人网站的统一素材和历史资料库

本仓库把原先分散在多个仓库的内容完整汇总到一个私有仓库。

---

## 目录结构

```
personal-site/                  ← 私有仓库根
├── index.html                  ← 本仓库主页（导航入口总览）
├── README.md                   ← 当前文档
├── .gitignore                  ← 忽略私有 .workbuddy 记忆文件
├── kuangke/                    ← 银河老站 Alpha（2025-06，完整复制）
│   ├── index.html              ← 朋友圈首页
│   ├── success.html            ← 成功日记
│   ├── ai.html / articles.html / books.html / concepts.html ...
│   ├── weekly.html / mindmap.html / reading.html ...
│   ├── data / games / images/  ← 子页面模块
│   ├── data.js / script.js / style.css
│   └── ...
├── v20206/                     ← 桌面 7 月新版现代个人主页
│   ├── index.html
│   ├── script.js
│   └── styles.css
└── assets/                     ← 公共图片资产
    └── images/
```

---

## 来源与整合历史

| 时间 | 来源 | 当前状态 |
|---|---|---|
| 2025-06 | `kuangke.github.io` | 大型内容站 → `kuangke/` |
| 2026-07-01 | 桌面 `personal-web/` | 极简现代主页 → `v20206/` |

---

## 隐私保护

- 原桌面版中的 `.workbuddy/` 记忆文件已排除（用 `.gitignore` 强制忽略）
- 本仓库为**私有**，不接受外部贡献
- 每次改版建议保留原版本目录不删，新增版本放新子目录

---

## 后续搭建路径

1. **快速部署**：直接以 `v20206/` 为基础，或用 `kuangke/` 某个模块（mindmap、success 等）作为起点
2. **融合改版**：把 `v20206/` 的现代 UI 框架 + `kuangke/` 的内容数据结合，形成下一代个人站
3. **纯归档**：维持现状，任何时候都能翻回来找内容或设计灵感

<Kuangke · Galaxy v1.0 · 2026-07-06>
