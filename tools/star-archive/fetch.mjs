#!/usr/bin/env node
/**
 * GitHub 收藏夹归档器 · star-archive
 *
 * 存在意义：电脑彻底重置后，GitHub 上点的 star 仍在（那是账号数据），
 * 但「当时为什么收藏它、它长什么样、哪天收的」这些现场信息会丢。
 * 本脚本每天把收藏夹拍一份快照推进私有仓库，重装后一个仓库就能复原。
 *
 * 产物（落在 kuangketongxue/kuangketongxue 仓库 stars/ 目录）：
 *   stars/snapshot.json                    全量快照：元数据 + 收藏时间 + README 校验
 *   stars/README.md                        人读索引，按收藏时间倒序
 *   stars/changelog/YYYY-MM-DD.md          当日变更：新收了谁、取消了谁
 *   stars/readme/<owner>__<repo>.md        项目 README 全文（防作者删库）
 *
 * 用法：
 *   node fetch.mjs                  正常跑：拉取 → 本地落盘 → 推私有仓库
 *   node fetch.mjs --no-push        只落本地，不推送（调试用）
 *   node fetch.mjs --refresh        强制重拉全部 README
 *   node fetch.mjs --limit 5        只处理前 N 个（冒烟测试用）
 *
 * 零依赖，Node 18+
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, 'out');            // 本地暂存，推送后保留作为下次 diff 基线
const CACHE_DIR = join(HERE, '.cache', 'readme');

const OWNER = 'kuangketongxue';
const REPO = 'kuangketongxue';                // 私有仓库，个人资产归档
const BRANCH = 'main';
const PREFIX = 'stars';                       // 仓库内目录

const args = process.argv.slice(2);
const NO_PUSH = args.includes('--no-push');
const REFRESH = args.includes('--refresh');
const LIMIT = (() => {
  const i = args.indexOf('--limit');
  return i >= 0 ? Number(args[i + 1]) : 0;
})();

const log = (...a) => console.log('[star-archive]', ...a);
const iso = (d = new Date()) => new Date(d.getTime() + 8 * 3600e3).toISOString().replace('Z', '+08:00');
const day = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ── token ────────────────────────────────────────────────────────────
const TOKEN = (() => {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try {
    const p = process.env.PATH || '';
    const extra = 'C:\\Program Files\\GitHub CLI';
    const env = { ...process.env, PATH: p.includes(extra) ? p : `${p};${extra}` };
    return execSync('gh auth token', { encoding: 'utf8', env, shell: 'cmd.exe' }).trim();
  } catch {
    return '';
  }
})();
if (!TOKEN) {
  console.error('[star-archive] 找不到 GitHub token（设 GITHUB_TOKEN，或先 gh auth login）');
  process.exit(1);
}

const API = 'https://api.github.com';

async function api(path, { method = 'GET', body, raw = false, attempt = 1, accept } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: {
      'User-Agent': 'kuang-star-archive',
      Accept: accept || (raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json'),
      Authorization: `Bearer ${TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const retryable = res.status === 403 || res.status === 429 || res.status >= 500;
    if (retryable && attempt < 3) {
      log(`GitHub ${res.status}，${attempt * 2}s 后重试：${path}`);
      await sleep(attempt * 2000);
      return api(path, { method, body, raw, accept, attempt: attempt + 1 });
    }
    const err = new Error(`GitHub ${res.status}: ${path} ${text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  return raw ? res.text() : res.json();
}

// ── 1. 拉全量收藏（starred_at 需要专门的 Accept 头，默认不返回）──────
async function fetchStarred() {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const batch = await api(`/user/starred?per_page=100&page=${page}&sort=created&direction=desc`, {
      accept: 'application/vnd.github.star+json',
    });
    if (!Array.isArray(batch) || batch.length === 0) break;
    for (const item of batch) {
      // star+json 模式下返回 { starred_at, repo }；普通模式下直接是 repo —— 两种都兼容
      const repo = item.repo || item;
      if (!repo?.full_name) continue;
      out.push({
        full_name: repo.full_name,
        description: repo.description || '',
        language: repo.language || '',
        topics: repo.topics || [],
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        archived: !!repo.archived,
        fork: !!repo.fork,
        pushed_at: repo.pushed_at,
        created_at: repo.created_at,
        license: repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : '',
        homepage: repo.homepage || '',
        url: repo.html_url,
        star: item.starred_at || '',      // 收藏时间，最关键的现场信息
        default_branch: repo.default_branch || 'main',
      });
    }
    if (batch.length < 100) break;
    if (LIMIT && out.length >= LIMIT) break;
  }
  return LIMIT ? out.slice(0, LIMIT) : out;
}

// ── 2. README 全文（只对新增/变化拉，靠缓存省 API）──────────────────
const readmePath = (fullName) => join(CACHE_DIR, fullName.replace('/', '__') + '.md');

async function grabReadme(fullName) {
  const cached = readmePath(fullName);
  if (!REFRESH && existsSync(cached)) {
    const text = readFileSync(cached, 'utf8');
    if (text.length > 0) return { text, fromCache: true };
  }
  try {
    const text = await api(`/repos/${fullName}/readme`, { raw: true });
    const clipped = text.length > 400_000 ? text.slice(0, 400_000) + '\n\n<!-- 超 400KB，已截断 -->\n' : text;
    writeFileSync(cached, clipped, 'utf8');
    return { text: clipped, fromCache: false };
  } catch (e) {
    if (e.status === 404) return { text: '', gone: true };
    // 空仓库、限流等：不缓存空结果，下次再试
    return { text: '', error: e.message };
  }
}

// ── 3. 读取上次快照作为 diff 基线 ────────────────────────────────────
function prevSnapshot() {
  const p = join(OUT_DIR, PREFIX, 'snapshot.json');
  if (!existsSync(p)) return { items: [] };
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return { items: [] };
  }
}

// ── 4. 渲染 ─────────────────────────────────────────────────────────
const esc = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\n/g, ' ').trim();
const fmtStars = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
const fmtDay = (s) => (s ? s.slice(0, 10) : '—');

function renderIndex(items, meta) {
  const byDate = [...items].sort((a, b) => String(b.star).localeCompare(String(a.star)));
  const lines = [];
  lines.push('# 我的 GitHub 收藏夹（归档）');
  lines.push('');
  lines.push('> 本文件由 `tools/star-archive/fetch.mjs` 每日自动生成，**请勿手改**。');
  lines.push('> 存在意义：电脑彻底重置、浏览器书签全丢之后，这张表能把你收藏过的东西一件件找回来。');
  lines.push('');
  lines.push(`- 收藏总数：**${items.length}**`);
  lines.push(`- 最近一次归档：${meta.updated}`);
  lines.push(`- 全量数据：[\`snapshot.json\`](./snapshot.json)（含语言、主题、星数、收藏时间）`);
  lines.push(`- README 全文：[` + '`readme/`' + `](./readme/)（作者删库也不怕）`);
  lines.push(`- 每日变更：[` + '`changelog/`' + `](./changelog/)`);
  lines.push('');
  // 按收藏月份分组，便于扫读
  const groups = new Map();
  for (const it of byDate) {
    const m = fmtDay(it.star).slice(0, 7);
    if (!groups.has(m)) groups.set(m, []);
    groups.get(m).push(it);
  }
  for (const [month, list] of groups) {
    lines.push(`## ${month === '—' ? '收藏时间未知' : month}（${list.length}）`);
    lines.push('');
    lines.push('| 项目 | 星数 | 语言 | 说明 | 收藏于 |');
    lines.push('|---|---:|---|---|---|');
    for (const it of list) {
      const name = it.gone ? `~~${it.full_name}~~（已消失）` : `[${it.full_name}](${it.url})`;
      lines.push(`| ${name} | ${fmtStars(it.stars)} | ${esc(it.language) || '—'} | ${esc(it.description).slice(0, 90) || '—'} | ${fmtDay(it.star)} |`);
    }
    lines.push('');
  }
  return lines.join('\n') + '\n';
}

function renderChangelog(added, removed, today, opts = {}) {
  const lines = [`# ${today} 收藏变更`, ''];
  // 首次归档没有基线，此时「新增」等于全量，写成增量会误导
  if (opts.firstRun) {
    lines.push(`首次归档：收录现有全部 ${opts.total} 个收藏，快照已建立。`);
    lines.push('');
    lines.push('此后每天只记录增量（新收了谁、取消了谁）。');
    return lines.join('\n') + '\n';
  }
  if (!added.length && !removed.length) {
    lines.push('今日无变化。');
    return lines.join('\n') + '\n';
  }
  if (added.length) {
    lines.push(`## 新收藏 ${added.length} 个`);
    lines.push('');
    lines.push('| 项目 | 星数 | 语言 | 说明 |');
    lines.push('|---|---:|---|---|');
    for (const it of added) {
      lines.push(`| [${it.full_name}](${it.url}) | ${fmtStars(it.stars)} | ${esc(it.language) || '—'} | ${esc(it.description).slice(0, 100) || '—'} |`);
    }
    lines.push('');
  }
  if (removed.length) {
    lines.push(`## 取消收藏 ${removed.length} 个`);
    lines.push('');
    for (const it of removed) lines.push(`- ${it.full_name}${it.description ? ` — ${esc(it.description).slice(0, 80)}` : ''}`);
    lines.push('');
  }
  return lines.join('\n') + '\n';
}

// ── 5. 推送：Git Data API 一次 commit，避免逐文件 PUT ────────────────
async function pushAll(files, message) {
  const ref = await api(`/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
  const parentSha = ref.object.sha;
  const parent = await api(`/repos/${OWNER}/${REPO}/git/commits/${parentSha}`);
  const baseTree = parent.tree.sha;

  // tree 里内联 content，一次提交整批文件
  const tree = Object.entries(files).map(([path, content]) => ({
    path,
    mode: '100644',
    type: 'blob',
    content,
  }));

  const newTree = await api(`/repos/${OWNER}/${REPO}/git/trees`, {
    method: 'POST',
    body: { base_tree: baseTree, tree },
  });
  const commit = await api(`/repos/${OWNER}/${REPO}/git/commits`, {
    method: 'POST',
    body: { message, tree: newTree.sha, parents: [parentSha] },
  });
  await api(`/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
    method: 'PATCH',
    body: { sha: commit.sha },
  });
  return commit.sha;
}

// ── main ────────────────────────────────────────────────────────────
async function main() {
  const today = day();
  log(`开始归档（${today}）`);

  const items = await fetchStarred();
  log(`拉到 ${items.length} 个收藏`);

  const prev = prevSnapshot();
  const prevMap = new Map((prev.items || []).map(x => [x.full_name, x]));
  const nowSet = new Set(items.map(x => x.full_name));
  const added = items.filter(x => !prevMap.has(x.full_name));
  const removed = (prev.items || []).filter(x => !nowSet.has(x.full_name));
  const firstRun = (prev.items || []).length === 0;
  log(`对比上次：新增 ${added.length}，取消 ${removed.length}${firstRun ? '（首次归档，无基线）' : ''}`);

  // README：新增的必拉；已有的走缓存
  mkdirSync(CACHE_DIR, { recursive: true });
  let fetched = 0, cached = 0, failed = 0;
  for (const [i, it] of items.entries()) {
    const r = await grabReadme(it.full_name);
    it.has_readme = !!r.text;
    it.readme_bytes = r.text ? Buffer.byteLength(r.text) : 0;
    if (r.text) { r.fromCache ? cached++ : fetched++; } else { failed++; }
    if ((i + 1) % 25 === 0) log(`  README 进度 ${i + 1}/${items.length}（新拉 ${fetched}，缓存 ${cached}）`);
  }
  log(`README 完成：新拉 ${fetched}，缓存命中 ${cached}，无/失败 ${failed}`);

  // 落本地（不清空：changelog 要逐日累积，readme 缓存也复用）
  mkdirSync(join(OUT_DIR, PREFIX, 'changelog'), { recursive: true });
  mkdirSync(join(OUT_DIR, PREFIX, 'readme'), { recursive: true });

  const snapshot = {
    updated: iso(),
    owner: OWNER,
    total: items.length,
    items: items.sort((a, b) => String(b.star).localeCompare(String(a.star))),
  };

  const files = {};
  files[`${PREFIX}/snapshot.json`] = JSON.stringify(snapshot, null, 2) + '\n';
  files[`${PREFIX}/README.md`] = renderIndex(items, snapshot);
  files[`${PREFIX}/changelog/${today}.md`] = renderChangelog(added, removed, today, { firstRun, total: items.length });

  for (const it of items) {
    if (!it.has_readme) continue;
    const text = readFileSync(readmePath(it.full_name), 'utf8');
    files[`${PREFIX}/readme/${it.full_name.replace('/', '__')}.md`] = text;
  }

  // 本地也留一份，供下次 diff 与人工检查
  for (const [p, content] of Object.entries(files)) {
    const full = join(OUT_DIR, p);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }
  log(`本地落盘 ${Object.keys(files).length} 个文件 → ${join(OUT_DIR, PREFIX)}`);

  // 双写点：daily10k 的选品信号
  const sidecar = {
    updated: snapshot.updated,
    note: '由 star-archive 生成，供 daily10k 选品读取。不要手改。',
    items: items.map(x => ({
      full_name: x.full_name,
      stars: x.stars,
      description: x.description,
      language: x.language,
      topics: x.topics,
      pushed_at: x.pushed_at,
      archived: x.archived,
      star: x.star,
      url: x.url,
    })),
  };
  mkdirSync(join(OUT_DIR, 'sidecar'), { recursive: true });
  writeFileSync(join(OUT_DIR, 'sidecar', 'starred.json'), JSON.stringify(sidecar, null, 2) + '\n', 'utf8');
  log(`选品信号清单 → ${join(OUT_DIR, 'sidecar', 'starred.json')}`);

  if (NO_PUSH) {
    log('--no-push：不推送，结束');
    return;
  }

  const msg = added.length || removed.length
    ? `stars: 归档 ${items.length} 个收藏（新增 ${added.length}，取消 ${removed.length}）`
    : `stars: 归档 ${items.length} 个收藏（无变化）`;
  const sha = await pushAll(files, msg);
  log(`已推送 ${commitHint(sha)}`);
}

function commitHint(sha) {
  return `${sha.slice(0, 7)} → https://github.com/${OWNER}/${REPO}/tree/${BRANCH}/${PREFIX}`;
}

main().catch(e => {
  console.error('[star-archive] 失败：', e.message);
  process.exit(1);
});
