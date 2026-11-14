# Crazy English Vocab — 纯本地英语单词记忆库

> Electron 桌面应用，断网也能用。查词、补记忆法、浏览词库，全部数据存在本地。

## 特性

- **纯本地** — 无服务器依赖，所有数据存在 IndexedDB，断网正常使用
- **8777 词预置** — 首次启动自动从 seed-data.json 导入完整词库（含 1832 原始词 + 6945 PDF 试卷词汇）
- **查词记忆** — 输入单词查已有记录，没有记忆法就补充后保存
- **词库浏览** — 分页、排序、过滤，支持按来源/星级筛选
- **相关词** — 自动展示词根相同的相关词汇
- **数据导入导出** — JSON 文件导出/导入，方便备份迁移
- **AI 助手** — 智能生成记忆方法（需联网）

## 快速开始

### 桌面应用（推荐）

```bash
git clone https://github.com/kuangketongxue/crazy-English.git
cd crazy-English
npm install
npm run build:export   # 静态导出到 out/
npm run gen:seed       # 生成种子数据
npm run electron:dev   # 启动桌面应用
```

双击桌面快捷方式 `Crazy English Vocab.lnk` 可直接启动。

### 浏览器预览

```bash
npm run build:export
npm run serve:export   # http://localhost:3000
```

## 开发

```bash
npm run dev            # 开发服务器 http://localhost:3000
npm run build:export   # 静态导出到 out/
npm run gen:seed       # 从 vocab.md 重新生成种子数据
npm run electron:dev   # 启动 Electron 桌面应用
npm run electron:build # 构建安装包
```

## 技术栈

- Electron — 桌面应用壳
- Next.js 15 + React 19 + TypeScript — UI 框架（静态导出）
- IndexedDB — 本地存储
- vocab.md — 词库数据源

## 许可证

MIT License
