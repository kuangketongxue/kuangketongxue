# CLAUDE.md — Personal Site

## 项目概述
个人自我介绍网站，纯静态 HTML/CSS/JS，部署到 Netlify。

**作者**: 狂客同学 (kuangketongxue)  
**联系**: kuangketongxue@gmail.com  
**GitHub**: https://github.com/kuangketongxue

## 文件结构
```
personal-site/
├── index.html                  # 唯一页面（单页应用）
├── style.css                   # 所有样式（Warm Editorial 主题）
├── images/                     # 静态资源
│   └── achievements/           # 成就图库（5张）
├── CLAUDE.md                   # 本文件
└── DOMAIN_PLAN.md              # 域名购买计划
```

## 技术特点
- **零依赖**: 不依赖任何框架或构建工具
- **纯静态**: 单个 HTML + CSS 文件，直接部署
- **双语支持**: 中文/英文切换 (`data-lang` 属性)
- **双主题**: 深色/浅色模式 + 自动检测系统偏好
- **Warm Editorial 主题**: 奶油白底色 + 深棕文字 + 琥珀橙 accent (Claude 风格)
- **Netlify Forms**: 留言表单直接提交到 Netlify
- **响应式设计**: 移动端友好 + 汉堡菜单
- **动态内容**: GitHub API 实时拉取项目列表
- **CSS 动画**: 滚动渐入、打字机、鼠标跟随光效、统计数字计数器、技能熟练度进度条

## 主要区块
| 区块 | ID | 说明 |
|------|-----|------|
| Hero | #home | 首屏 + 打字机效果 |
| About | #about | 自我介绍 + 统计数据 |
| Now | #now | 当前在做什么（实时状态） |
| Achievements | #achievements | 成就展示 + 图片画廊 |
| Projects | #projects | 项目展示 + GitHub 动态同步 |
| Skills | #skills | 技能分类展示 + 熟练度进度条 |
| Timeline | #timeline | 成长历程时间线 |
| Testimonials | #testimonials | 他人评价（中英双语） |
| Links | #links | 社交平台链接 |
| Blog | #blog | 文章列表（含标签和阅读时长） |
| Contact | #contact | 联系表单 |
| CTA | - | 行动召唤区块 |

## 部署方式
1. 访问 https://app.netlify.com/drop
2. 拖拽 `personal-site` 文件夹
3. 等待部署完成（约 1-2 分钟）
4. 获得 `xxx.netlify.app` 域名

## 自定义域名
见 `DOMAIN_PLAN.md`

**版本**: 2.2.0 (2026-05-21)
- T11: 修复 GitHub 项目英文模式显示 Bug（.zh → 无语言类、错误消息双语）
- T12: 修复 CSS — title 版本 v2.1.0、--glow-cyan 变量、body::before 去重、.reveal 去重、print display 语法
- T13: 移除假评价区 + 添加"更多开源项目"展示（AIHOT/Hermes Agent 等）
- T14: 博客添加展开/收起交互（collapsed + toggleBlog 函数）

**版本**: 2.1.0 (2026-05-21)
- T1: AI资讯聚合/口述日记/漫剧创作 3个项目卡片增加"查看详情"弹窗
- T2: Vocab 卡片描述更新至 v3.1.0（Sensenova AI 生成释义、去除复习模块、已开源）
- T3: Life OS 卡片描述更新（5110+小时、飞书实时同步、自动化数据录入）
- T4: Detective Empire 增加查看详情弹窗
- T5: 博客文章内容更新（离线单词库、AI 生成释义、职业目标）
- T6: 修复占位链接 — Bilibili/YouTube/Twitter 链接改为 toast 提示、移除假"下载简历"按钮、Vocab 弹窗接入 GitHub release、Life OS 链接改为"即将上线"
- T7: 补充英文翻译 — 评价区、博客标题/摘要、链接区提示、Contact 标题全部双语
- T8: 添加 SEO — Open Graph / Twitter Cards / 结构化数据 JSON-LD / canonical URL / meta description 英文
- T9: 可访问性修复 — 动态 lang 属性、aria-label 图标按钮、aria-hidden 装饰元素、skip nav 链接、modal 对话框角色、Escape 关闭
- T10: 修复 UX 问题 — 图库主图改 lazy loading + 所有缩略图添加 width/height/loading="lazy" 防止布局偏移

**版本**: 2.0.0 (2026-05-21)
- 网站内容根据 interview-summary.md 记忆全面重构
- Hero：打字机文案更新（第一性原理/拯救世界/Life OS/AI技术主笔目标）
- About：加入人生终极使命、AI技术主笔职业目标、决策模型四象限
- About：标签更新（漫剧创作者、务实的行动派）
- About：时间线亮点更新（人生管理系统/离线单词库/单动作健身）
- Now：4个卡片全部更新（技术主笔作品集/单动作健身/漫剧创作/记忆系统进化）
- Achievements：描述更具体（14h+健身/开源v3.1.0/闲鱼MVP行动）
- Timeline：5月21日节点更新为单词库重构+开源
- Skills：内容创作区更新（漫剧创作/AI Comics）
- Blog：文章摘要更新

**版本**: 1.2.0 (2026-05-21)
- About 区增强：核心数据展示、标签云、时间线亮点
- 项目卡片：截图占位、故事线补充
- Blog：2 篇真实文章内容（AI 工具实践 + 产品开发路径）
- 评价区：改为真实来源标注（GitHub/B站/朋友圈）
- 体验优化：减少动画噪音、Hero 文案具体化、alert→toast
- 技术细节：favicon、主题切换过渡动画
- 技能条：移除 shimmer 动画（太吵）
- 项目卡片悬停：降低强度

**版本**: 1.1.0 (2026-05-21)
- 全局微交互增强：按钮点击反馈、导航链接下划线动画、卡片悬停效果升级
- 项目卡片：悬停放大+emoji旋转、查看详情改为弹窗交互（vocab/lifeos）
- 技能区：进度条流光动画(shimmer)、标签悬停上移效果
- 时间线：悬停位移增强、节点图标缩放
- 移动端菜单：导航链接依次淡入动画
- 新增 Toast 提示组件
- 滚动进度条高度增强、返回顶部按钮 bounceIn 动画
- 表单输入框悬停+聚焦效果增强
- 自定义光标（桌面端）
- 暗色主题噪声纹理优化

**版本**: 1.0.3 (2026-05-21)
- 导航加 Now 区块链接（桌面端 + 移动端）
- Hero 打字机文本升级（6 条更有冲击力的文案）
- 评价区：高中生→大学生，补全英文翻译
- 成就区：描述更具体，加数据支撑（365天、5110小时等）
- 联系方式区：加 GitHub 链接，hover 效果
- 项目卡片：前两个加"查看详情"链接
- 技能条：滚动触发动画填充
- 清理重复图片文件（删除5个哈希命名的重复文件）
- Blog 文章加标签和阅读时长
- 时间线补充更多节点 + 未来占位
