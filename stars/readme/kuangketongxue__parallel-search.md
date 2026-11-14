# parallel-search

[English](#english) | [中文](#chinese) | [日本語](#japanese)

**One command gives your agent every search engine at once.**

Multi-engine web search for AI agents. Fans a single query out to every configured backend in parallel, then merges, deduplicates and **ranks** the results. Backends that run out of quota are put on a cooldown and retried automatically — none is ever permanently disabled.

Pure Python standard library: no `pip install`, no browser extension, no server. Keys live in `config.json`, which is gitignored and never leaves your machine.

### Hand this repo to your agent

Paste the block below into your agent — it is all an agent needs to wire the tool up itself. Replace the `<...>` with your own keys (every engine has a free tier, only Exa is required — see [Get keys](#1-get-keys--all-have-free-tiers-none-require-a-credit-card)):

```text
Read AGENTS.md at the root of https://github.com/kuangketongxue/parallel-search and follow it exactly.
Clone the repo, wire it up with my keys, verify them, then use this tool for web search from now on.
EXA_KEY=<paste your Exa key>
TAVILY_KEY=<paste your Tavily key, optional>
ZHIHU_SECRET=<paste your Zhihu Access Secret, optional>
```

The agent picks a working Python, clones, runs `--setup` (which **probes each key** and says outright if one is dead), confirms with `--check`, and searches. Nothing else for you to do.

If you prefer to drive it yourself:

```bash
git clone https://github.com/kuangketongxue/parallel-search
cd parallel-search
python scripts/parallel_search.py --setup \
  --exa-key "your-exa-key" \
  --tavily-key "tvly-..." \
  --zhihu-secret "your-zhihu-token"

python scripts/parallel_search.py --query "your question" --top-k 20
```

That's it. No config file editing, no dependencies, no browser extension.

> **`python` in every example below** means *whichever interpreter actually runs on your
> machine* — see [Step 0](#0-make-sure-python-actually-runs), because on stock
> Windows and macOS the bare `python` command can silently do nothing.

---

<a name="english"></a>

## English

## Why

Most search tools give you one engine, and one engine misses things. This runs **six backend instances across five engines** in parallel and reconciles them:

- **Cross-source consensus** — a URL found by three backends ranks above one found by a single backend
- **Never silently degraded** — every dropout is reported with its reason, so you always know what you're *not* seeing
- **Never permanently disabled** — quotas and IP blocks are temporary conditions, not verdicts

## Quick start

### 0. Make sure Python actually runs

The bare `python` command can **fail while printing nothing**. On Windows the Microsoft
Store ships an app-execution alias that exits with code 49 and no message; on macOS `python`
may simply not exist. Check before you blame this repo:

```bash
python  -c "import sys; print(sys.version)"   # must print a version, not nothing
python3 -c "import sys; print(sys.version)"
py -3   -c "import sys; print(sys.version)"   # Windows launcher
```

Use whichever one printed a version, in every command below. If none of them did, install a
real Python 3.9+ (`winget install Python.Python.3.12`, `brew install python3`, or python.org).
This tool has **no third-party dependencies**, so that is the entire installation.

### 1. Get keys — all have free tiers, none require a credit card

| Engine | What to get | Free tier |
|---|---|---|
| **Exa** — primary | [dashboard.exa.ai](https://dashboard.exa.ai) → API Keys | $10/month ≈ 1,400 small searches (`top_k`≤10), ~280 at `top_k` 30 |
| **Yuanbao** — Tencent, strongest on Chinese | [console.cloud.tencent.com/wsapi/index](https://console.cloud.tencent.com/wsapi/index) → activate the service → create a *service API KEY* (`sk-...`) | 2,000 calls per calendar month |
| **Tavily** | [app.tavily.com](https://app.tavily.com) | 1,000 credits/month |
| **Zhihu** — optional, Chinese content | [developer.zhihu.com](https://developer.zhihu.com/profile) → Access Secret | 1,000 calls/day |
| **Firecrawl** — optional | Nothing to get. Works keyless | 1,000 credits/month, no signup |

**Only Exa is required for the primary backend.** Everything else is optional and simply adds coverage. With nothing configured at all, Firecrawl's keyless tier still gives you working search.

Yuanbao is billed **per call, not per result**. The first **2,000 calls of each calendar month are
free** — for normal use the bill is zero. Only calls beyond that are charged (20 CNY per 1,000 on
the standard tier). Because billing is per call, page size is free — the tool always fills `Cnt` up
to one of the five legal steps (10/20/30/40/50).

**A local hard cap keeps it free.** The tool counts its own calls per calendar month
(`state/yuanbao_quota.json`) and simply stops sending requests at 2000 — no request, no charge.
The counter is charged *before* the request goes out, so a crash cannot under-count. Calls the
provider clearly refused (bad key, service not activated, rejected parameters) are refunded to the
counter; timeouts and 5xx are not, since those may already have been served. Set
`yuanbao_monthly_limit` lower if you want a safety margin — but the cap is clamped to 2000, so it
can never be raised above the free allowance.

### 2. Configure — one command

```bash
python scripts/parallel_search.py --setup \
  --exa-key "your-exa-key" \
  --yuanbao-key "sk-your-yuanbao-key" \
  --tavily-key "tvly-first-key" --tavily-key "tvly-second-key" \
  --zhihu-secret "your-zhihu-token"
```

- Repeat `--exa-key` / `--tavily-key` / `--firecrawl-key` once per key; `--yuanbao-key` takes one
- `--zhihu-secret` covers **both** site and global search — one token is enough
- Re-running only **adds** keys; it never overwrites what you already have
- `enabled_backends` is an allow-list, so saving a Yuanbao key also **inserts it into that list**
  (right after Exa) — you do not have to hand-edit JSON for the new source to start running
- **It probes every key you just pasted** and reports `verified_backends` / `key_problems`,
  so a typo'd or expired secret is caught here instead of surfacing as a quiet downgrade
  three searches later. Add `--no-verify` only if you want it to write and say nothing.
- The JSON form works too, which is convenient for agents:

```bash
python scripts/parallel_search.py --setup \
  '{"exa_keys":["..."],"yuanbao_api_key":"sk-...","tavily_keys":["...","..."],"zhihu_access_secret":"..."}'
```

### 3. Verify

`--setup` already did this once. Re-run it any later — it is how you answer "is my quota gone,
is my key dead, is this backend blocked?" without guessing:

```bash
python scripts/parallel_search.py --check
```

Prints per-backend status, HTTP code and reason. The probe uses the smallest page size, so it
costs close to nothing. Then price a real search before sending it:

```bash
python scripts/parallel_search.py --query "your question" --top-k 10 --estimate
```

### 4. Search

```bash
python scripts/parallel_search.py --query "your question" --top-k 20
```

## Cost control

Fetch sizes are derived from `top_k`, never a fixed page. Quote first, then search:

```bash
python scripts/parallel_search.py --query "AI agents" --top-k 10 --estimate
python scripts/parallel_search.py --query "AI agents" --top-k 10 --cost cheap
```

| Mode | Exa | Firecrawl | Yuanbao | Tavily |
|------|-----|-----------|---------|--------|
| `cheap` | 1.0× `top_k` | 1.5× | 1.2× | 20 (fixed) |
| `balanced` (default) | 1.3× | 2.0× | 1.5× | 20 |
| `thorough` | 2.0× | 3.0× | 2.5× | 20 |

The rows above `top_k` are insurance, not output: the answer is truncated to
`top_k` and the spares only surface when another backend drops out mid-run.
Exa is the only backend billed in USD (`$0.007` covers the first 10 results,
then `$0.001` per extra result), Firecrawl's marginal credit price *falls* with
volume (measured 10→2, 25→6, 50→10, 100→16 credits) so it carries the wide net,
Yuanbao bills per call so a wider page costs nothing, and Tavily bills 1 credit
per call however many results come back — so it always fetches its full 20.
`--estimate` reads the same resolver the fan-out uses, and every run reports what
it really spent in `spend`.

`cost_mode` lives in `config.json`; `--cost`, `--top-k` and the enabled-backend
set are all part of the cache key, so changing a parameter cannot be served a
cached page fetched under different one.

## Supported backends

| Backend | Weight | Instances | Per-query limit | Key required |
|---------|--------|-----------|-----------------|--------------|
| **Exa** | **1.00 (primary)** | up to N keys | `numResults<=100` | yes |
| Firecrawl | 0.95 | up to N keys + 1 keyless | `limit=100` / `30` keyless | optional |
| **Yuanbao (Tencent)** | 0.93 | 1 | `Cnt` ∈ {10,20,30,40,50} | yes (2,000 free/month) |
| Tavily | 0.92 | up to N keys | `max_results=20` | yes |
| Zhihu site search | 0.88 | 1 | `count=10` | optional |
| Global web search | 0.85 | 1 | `count=20` | optional |
| Generic HTTP | as configured | as configured | as configured | depends |

Weight order is fixed: **Exa > Firecrawl > everything else.**

Raw recall per query: **Exa 100×N + Firecrawl 100 + Yuanbao 50 + Tavily 20×N + Zhihu 10 + Global 20**, before dedup.

Yuanbao sits *below* Firecrawl on purpose. It is the search behind the Yuanbao app, reranked by an
LLM over 157 curated authoritative verticals (government, news, academic, finance) with minute-level
freshness on policy/quotes/filings — the best source authority in this list for Chinese queries. But
its retrieval is lexical and its recall is narrower than a broad crawler's, and this tool ranks on
trust weighted by coverage. Yuanbao buys *authority*; Firecrawl buys *breadth*.

## Commands

| Command | Purpose |
|---------|---------|
| `--setup` + key flags | Write all keys at once, then **probe every key** and report which backends are really live |
| `--no-verify` | With `--setup`: only write, skip the probe (a dead key then stays hidden until the first search) |
| `--query "..."` | Search (also accepts a JSON payload) |
| `--top-k N` | Max results returned; unset means `default_top_k` from config |
| `--cost MODE` | `cheap` / `balanced` (default) / `thorough` — how far above `top_k` each backend fetches |
| `--estimate` | Price this search first: per-backend fetch counts and spend. Calls nothing |
| `--no-cache` | Bypass the 24h result cache |
| `--check` | Health probe every backend (smallest page, ~nothing spent) |
| `--list-backends` | Resolved backends, weights, credential presence and the fetch plan |
| `--out FILE` | Also write the JSON result to a file |
| `--timeout N` | Fan-out deadline in seconds, default 90 |

## Output

```json
{
  "query": "AI agents",
  "total_results": 20,
  "tools_used": ["exa:1", "firecrawl:1", "tavily:1", "zhihu", "global"],
  "tools_skipped": [{"tool": "tavily:2", "reason": "cooldown", "cooldown_until": 1791992629.5}],
  "exa_cost_usd": 0.017,
  "results": [
    {
      "title": "...", "url": "...", "snippet": "...",
      "source": "exa:1", "sources": ["exa:1", "global"],
      "score": 0.82, "host": "example.com", "rank": 1,
      "published": "2026-09-01T00:00:00Z"
    }
  ],
  "elapsed_ms": 6600,
  "cache": "miss",
  "fetched_at": "2026-10-14T12:00:00+08:00"
}
```

**Read these fields:**

- `score` — relevance, already sorted descending
- `sources` — every backend that returned this URL. More than one means cross-source consensus, a much stronger signal than any single engine
- `tools_skipped` — **always check this.** `reason` explains every dropout:
  - `no_key` / `no_secret` — no credential configured for that backend (nothing is wrong)
  - `auth_failed` — the key is wrong (see the `hint` field)
  - `plan_cap` — out of credits or plan cap (HTTP 402 / 432 / 433)
  - `rate_limited` — too many requests (HTTP 429)
  - `cooldown` — cooling down from an earlier failure, will retry automatically
  - `ip_blocked` / `keyless_ip_blocked` — the provider refused your IP (VPN/proxy); an API key fixes this
  - `timeout` — the backend took longer than the deadline
  - `empty` — the backend answered fine but returned nothing for this query
  - `bad_response` / `bad_spec` — an unparseable reply, or a malformed `http_sources` entry
- `primary_backend_missing` — present when Exa did not contribute; ranking then has no semantic lead signal

## Ranking

```
score = (0.42·term_coverage + 0.20·title_coverage + 0.18·rank_decay + 0.20·consensus) × backend_weight
```

- **term_coverage** — how much of your query appears in the title + snippet
- **title_coverage** — the same, weighted heavier; a title hit is a stronger signal
- **rank_decay** — position within its own backend's result list
- **consensus** — how many backends found this URL

CJK queries are scored on character bigrams, so Chinese queries rank correctly with no segmenter dependency.

## Cooldown tiers

Failures are classified, not lumped together — a wrong fix is worse than no fix.

| Failure | Cooldown | What it actually means |
|---------|----------|------------------------|
| `rate_limited` (429) | `Retry-After` if present, else 1h | Too many requests, retry later |
| `plan_cap` (402 / 432 / 433) | 24h | Out of credits or plan cap. Exa also returns 402 when the balance hits zero |
| `ip_blocked` | 24h | The provider considers your IP a VPN/proxy. An API key bypasses this |
| `auth_failed` (401 / 403, Zhihu `Code=20001`) | 6h | The key is wrong; fix it in config |
| Zhihu `Code=30001` | 1h | Frequency limit |
| Yuanbao `ResourceNotFound` → `service_not_opened` | **none** | The service was never activated on that Tencent Cloud account. Deliberately not cooled: the fix is a console click and the next run should succeed immediately |

Cooling-down backends are reported as `reason: "cooldown"` and are **retried automatically** once the cooldown expires. Nothing is ever permanently disabled.

## Configuration

Keys can live in `config.json` (gitignored) or in environment variables — the env var is used when the config value is empty.

| Env var | Config key |
|---------|-----------|
| `EXA_API_KEY` | `exa_keys` |
| `YUANBAO_SEARCH_API_KEY` / `TENCENTCLOUD_WSA_APIKEY` | `yuanbao_api_key` |
| `FIRECRAWL_API_KEY` | `firecrawl_keys` |
| `TAVILY_API_KEY` | `tavily_keys` |
| `ZHIHU_ACCESS_SECRET` | `zhihu_access_secret` |
| `GLOBAL_ACCESS_SECRET` | `global_access_secret` |

Useful non-key settings (all documented inline in `config.example.json`):

- `default_top_k` — default result count, default 30
- `cache_ttl_seconds` — result cache lifetime, default 86400 (24h)
- `enabled_backends` / `disabled_backends` — turn sources on or off
- `exa_type` — `auto` (default) / `neural` / `keyword` / `fast` / `deep-lite` / `deep` / `deep-reasoning`. The `deep-*` modes cost more and take 4-40s
- `exa_num_results` — 1..100. **The base price covers the first 10 results; results past that are billed separately.** 25 is a good default: the extra 15 usually lose to ranking anyway
- `exa_category` — `company` / `publication` / `news` / `personal site` / `financial report` / `people`. Note these categories **do not support** date filters or `excludeDomains`
- `exa_fetch_text` — full page text is billed per page; defaults to highlights-only, which is enough for ranking
- `tavily_topic` — `general` / `news` / `finance`
- `news_backends` — add a Firecrawl news pass (needs a Firecrawl key)

## Adding a backend without touching code

```json
"http_sources": [
  {
    "id": "brave",
    "url": "https://api.search.brave.com/res/v1/web/search?q={query}&count=20",
    "headers": {"Accept": "application/json"},
    "secret_env": "BRAVE_API_KEY",
    "auth_header": "Bearer {secret}",
    "method": "GET",
    "results_path": "web.results",
    "fields": {"url": "url", "title": "title", "snippet": "description"},
    "weight": 0.95
  }
]
```

It appears as `http:brave` and participates in dedup, ranking and cooldown like any built-in backend.

## Connect your agent

Three ways to wire this up, depending on what your agent speaks.

### Option A — MCP (recommended, works with most agents)

`scripts/mcp_server.py` is a stdio MCP server with zero dependencies. It exposes three tools: `search`, `estimate` and `check`. Any MCP-capable agent can call it.

**Claude Desktop** — edit `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "parallel-search": {
      "command": "python",
      "args": ["/abs/path/to/parallel-search/scripts/mcp_server.py"]
    }
  }
}
```

**Cursor** — same JSON under Settings → MCP.

**Cline / Roo / other VS Code agents** — same JSON in their MCP settings.

Restart the client and the tools appear automatically. No keys needed for a first run — Firecrawl's keyless tier responds immediately; add keys with `--setup` for the rest.

### Option B — Agent skill (Claude Code / WorkBuddy)

Clone the repo into your skills directory and the agent discovers it on its own:

```bash
# Claude Code
git clone https://github.com/kuangketongxue/parallel-search ~/.claude/skills/parallel-search

# WorkBuddy
git clone https://github.com/kuangketongxue/parallel-search ~/.workbuddy/skills/parallel-search
```

Then run `--setup` inside that directory. The `SKILL.md` front matter tells the agent when to reach for it.

### Option C — Plain CLI (any agent that can run a shell)

Every command prints JSON on stdout, so an agent can shell out directly:

```bash
python /abs/path/to/parallel-search/scripts/parallel_search.py --query "..." --top-k 10
```

### What the agent sees

| Tool | What it returns |
|------|-----------------|
| `search` | Ranked results with `score`, `sources` (cross-engine consensus), plus `tools_skipped` explaining any backend that did not contribute |
| `estimate` | Per-backend fetch counts and predicted spend. Calls nothing |
| `check` | Which backends are live right now |

The agent should read `tools_skipped` on every search — it is how it knows whether a thin result set is the question's fault or a missing key.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `primary_backend_missing` | No Exa key | Run `--setup --exa-key ...` |
| `reason: "ip_blocked"` on Firecrawl | Your IP looks like a VPN/proxy | Get a free key at [firecrawl.dev](https://firecrawl.dev), or turn off the VPN |
| `reason: "plan_cap"` | Out of credits | Wait for the monthly reset, or upgrade |
| `reason: "auth_failed"` | Wrong key | Re-copy it; Zhihu tokens come from the profile page |
| All backends skipped at once | Proxy / network | Test with `--check`, then check `curl https://api.exa.ai` |
| Results feel off-topic | Only one backend alive | Check `tools_skipped`; add Exa |

## Requirements

- Python 3.9+ (developed and tested on 3.13)
- Zero Python dependencies — stdlib only
- No Node.js, no browser extension, no external services

---

<a name="chinese"></a>

## 中文

## 这是什么

**一句话让你的 agent 拥有全部搜索引擎。**

给 AI agent 用的多引擎搜索。单个查询同时扇出到所有已配置的后端，然后合并、去重、**排序**。额度耗尽的后端自动进入冷却并稍后重试——**没有任何一个源会被永久禁用**。

```bash
git clone https://github.com/kuangketongxue/parallel-search
cd parallel-search
python scripts/parallel_search.py --setup \
  --exa-key "你的exa-key" \
  --tavily-key "tvly-..." \
  --zhihu-secret "你的知乎token"

python scripts/parallel_search.py --query "你的问题" --top-k 20
```

完事。不用手改配置文件，不用装依赖，不用浏览器扩展。

## 快速开始

### 0. 先确认 Python 真的能跑

裸 `python` 命令可能**一声不响地失败**：Windows 自带的 Microsoft Store 别名会退出码 49、
什么都不打印；macOS 上 `python` 可能压根不存在。先别怀疑本仓库，验一下：

```bash
python  -c "import sys; print(sys.version)"   # 必须打印出版本号，不是空白
python3 -c "import sys; print(sys.version)"
py -3   -c "import sys; print(sys.version)"   # Windows 启动器
```

下面所有命令里的 `python`，都请换成上面**能打印出版本号**的那一个。三个都不行就装一个真正的
Python 3.9+（`winget install Python.Python.3.12`、`brew install python3` 或 python.org）。
本工具**零第三方依赖**，装完 Python 就等于装完了工具。

### 1. 拿 key —— 都有免费档，都不需要信用卡

| 引擎 | 怎么拿 | 免费额度 |
|---|---|---|
| **Exa**（主源） | [dashboard.exa.ai](https://dashboard.exa.ai) → API Keys | 每月 $10 ≈ 小请求（`top_k`≤10）约 1400 次；`top_k` 30 时约 280 次 |
| **元宝搜索**（腾讯，中文最强） | [console.cloud.tencent.com/wsapi/index](https://console.cloud.tencent.com/wsapi/index) → 开通服务 → 创建「服务 API KEY」（`sk-...`） | 每自然月 2000 次 |
| **Tavily** | [app.tavily.com](https://app.tavily.com) | 每月 1000 credits |
| **知乎**（可选，中文内容） | [developer.zhihu.com](https://developer.zhihu.com/profile) → Access Secret | 每天 1000 次调用 |
| **Firecrawl**（可选） | 不用拿。免key 也能用 | 每月 1000 credits，无需注册 |

**只有 Exa 是主源必填项。** 其他都是可选，加了只是多一层覆盖。什么都不配的话，Firecrawl 免key 层照样能搜。

元宝搜索**按次计费、不按条**。每自然月**前 2000 次免费，正常用不花钱**；只有超出 2000 次的
那部分才按标准版 20 元/千次计。因为按次收费，页大小是免费的——`Cnt` 永远填满到五个合法档位
（10/20/30/40/50）之一，拉多了不额外花钱。

**本地硬上限，保证不花钱**。skill 按自然月自己数调用次数（`state/yuanbao_quota.json`），
达到 2000 次就直接不发请求——不发请求就不产生费用。**扣数发生在请求发出之前**，进程崩了
也不会少算。服务端明确拒绝的请求（key 错 / 服务未开通 / 参数不支持）会退还计数；超时和
5xx **不退**，因为那些请求可能已经受理计费，宁可多扣一次也不许超。想留安全垫就设
`yuanbao_monthly_limit` 小值（如 1800）——但上限会被夹在 2000 以内，**设大了无效**。

### 2. 配置 —— 一条命令

```bash
python scripts/parallel_search.py --setup \
  --exa-key "你的exa-key" \
  --yuanbao-key "sk-你的元宝key" \
  --tavily-key "tvly-第一个" --tavily-key "tvly-第二个" \
  --zhihu-secret "你的知乎token"
```

- `--exa-key` / `--tavily-key` / `--firecrawl-key` **一个 key 写一个参数**，重复传；`--yuanbao-key` 只传一个
- `--zhihu-secret` **一个就够**，站内搜索和全网搜索共用同一个凭据
- 重复执行**只追加不覆盖**，不会弄丢已有的 key
- `enabled_backends` 是白名单，所以写入元宝 key 时脚本会**自动把它插进已有白名单**（Exa 之后），
  不用手改 JSON 才会生效
- **它会逐个探测你刚粘进去的每个 key**，回报 `verified_backends` / `key_problems`：
  打错的、过期的、被限流的凭据在这一步就暴露，而不是等你搜了三次才发现主源一直是哑的。
  确实只想写不想验，才加 `--no-verify`
- 也支持 JSON 形式，agent 调用更方便：

```bash
python scripts/parallel_search.py --setup \
  '{"exa_keys":["..."],"yuanbao_api_key":"sk-...","tavily_keys":["...","..."],"zhihu_access_secret":"..."}'
```

### 3. 体检

`--setup` 已经做过一次体检。以后随时可以再跑——「我额度用完了吗、key 死了吗、这个源被 IP 挡了吗」
就靠它回答，别靠猜：

```bash
python scripts/parallel_search.py --check
```

逐源报告状态、HTTP 码与原因。探测走最小页面，几乎不花钱。真搜索之前先报价：

```bash
python scripts/parallel_search.py --query "你的问题" --top-k 10 --estimate
```

### 4. 搜

```bash
python scripts/parallel_search.py --query "你的问题" --top-k 20
```

## 成本控制

抓取量按 `top_k` 推算，不是固定页。先报价、再搜：

```bash
python scripts/parallel_search.py --query "AI Agent" --top-k 10 --estimate
python scripts/parallel_search.py --query "AI Agent" --top-k 10 --cost cheap
```

| 模式 | Exa | Firecrawl | 元宝 | Tavily |
|------|-----|-----------|------|--------|
| `cheap` | 1.0× `top_k` | 1.5× | 1.2× | 20（固定） |
| `balanced`（默认） | 1.3× | 2.0× | 1.5× | 20 |
| `thorough` | 2.0× | 3.0× | 2.5× | 20 |

超出 `top_k` 的那部分是**备份不是产出**：结果最终截断到 `top_k`，多拉的几条只在别的源这一轮挂掉时才顶上来。Exa 是唯一按美元计价的源（$0.007 含前 10 条，之后每条 $0.001）；Firecrawl 的边际信用点随量下降（实测 10→2、25→6、50→10、100→16），宽网由它撒最划算；元宝按次计费，页面拉宽不多花钱；Tavily 按次计费，拉 5 条和拉 20 条一样贵，所以固定拉满 20。`--estimate` 与真实扇出读的是同一个推算函数，跑完还会在 `spend` 里回报实际花费。

`cost_mode` 写在 `config.json`；`--cost`、`--top-k` 和启用的源集合都进缓存 key，换参数不会被上一次的缓存顶包。

## 支持的后端

| 后端 | 权重 | 实例数 | 单次上限 | 需要 key |
|------|------|--------|----------|---------|
| **Exa** | **1.00（主源）** | 最多 N 个 | `numResults<=100` | 是 |
| Firecrawl | 0.95 | 最多 N 个 + 1 个免key | `limit=100` / 免key `30` | 可选 |
| **元宝搜索（腾讯）** | 0.93 | 1 | `Cnt` ∈ {10,20,30,40,50} | 是（每月 2000 次免费） |
| Tavily | 0.92 | 最多 N 个 | `max_results=20` | 是 |
| 知乎站内搜索 | 0.88 | 1 | `count=10` | 可选 |
| 知乎全网搜索 | 0.85 | 1 | `count=20` | 可选 |
| 通用 HTTP | 按配置 | 按配置 | 按配置 | 视情况 |

权重顺序固定：**Exa ＞ Firecrawl ＞ 其他所有源**。

单次原始召回：**Exa 100×N + Firecrawl 100 + 元宝 50 + Tavily 20×N + 知乎 10 + 全网 20**（去重前）。

元宝**故意排在 Firecrawl 之下**。它就是元宝 App 背后那套联网搜索，用大模型重排，
内置 157 个权威垂域信源（政府/新闻/学术/财经），政策、行情、财报分钟级更新——
中文查询里信源权威性是这份清单里最好的。但它的检索是词面匹配、召回面比通用爬虫窄，
而本工具的排序是「信任度按覆盖面加权」。**元宝买的是权威性，Firecrawl 买的是广度。**

## 命令

| 命令 | 用途 |
|------|------|
| `--setup` + key 参数 | 一句话写入全部 key，然后**逐个探测**，回报哪些后端是真能用 |
| `--no-verify` | 配合 `--setup`：只写入、跳过探测（坏 key 会一路隐藏到首次搜索） |
| `--query "..."` | 搜索（也接受 JSON 载荷） |
| `--top-k N` | 最终返回条数；不传则用 config 的 `default_top_k` |
| `--cost MODE` | `cheap` / `balanced`（默认）/ `thorough` —— 各源在 `top_k` 之上多拉多少 |
| `--estimate` | 先报价：各源发几条、花多少。**一次请求都不发** |
| `--no-cache` | 跳过 24h 结果缓存 |
| `--check` | 逐源健康探测（按最小页面探测，几乎不花钱） |
| `--list-backends` | 后端、权重、凭据就位情况 + 本次抓取计划 |
| `--out FILE` | 结果同时写文件 |
| `--timeout N` | 整场截止时间（秒），默认 90 |

## 输出字段怎么读

- `score` —— 相关性分数，已降序
- `sources` —— 命中这条 URL 的所有后端。**多于一个说明多源交叉命中，比任何单源结论都可信**
- `tools_skipped` —— **每次都要看**，`reason` 说明每个源为什么没参与：
  - `no_key` / `no_secret` —— 该源没配凭据（不算故障）
  - `auth_failed` —— key 错了（带 `hint` 字段）
  - `plan_cap` —— 额度或套餐上限耗尽（HTTP 402 / 432 / 433）
  - `rate_limited` —— 请求太频繁（HTTP 429）
  - `cooldown` —— 之前失败正在冷却，**到期自动重试**
  - `ip_blocked` / `keyless_ip_blocked` —— 对方判定你的 IP 是代理/VPN，配个 key 就能绕过
  - `timeout` —— 超过截止时间
  - `empty` —— 该源正常响应但这次没返回任何结果
  - `bad_response` / `bad_spec` —— 返回体解析不了，或 `http_sources` 配置写坏了
- `primary_backend_missing` —— 有这个字段说明主源 Exa 没参与，当前排序缺少语义兜底

## 排序算法

```
score =（0.42·词覆盖率 + 0.20·标题覆盖率 + 0.18·排名衰减 + 0.20·跨源共识）× 后端权重
```

- **词覆盖率** —— 查询词有多少出现在标题+摘要里
- **标题覆盖率** —— 同上但权重更高，标题命中是更强的信号
- **排名衰减** —— 在自己那个后端原始结果里的位置
- **跨源共识** —— 有几个后端同时找到了这条

中文查询走字符二元组，不依赖分词库也能正确排序。

## 冷却分档

失败会被分类而不是一刀切——**给错修复建议比不给更糟**：

| 失败 | 冷却 | 真实含义 |
|------|------|----------|
| `rate_limited`（429） | 按 `Retry-After`，至少 1h | 请求太密，稍后自动重试 |
| `plan_cap`（402 / 432 / 433） | 24h | 额度/预算耗尽。Exa 余额归零也是 402 |
| `ip_blocked` | 24h | 对方认为你的 IP 是代理/VPN。配官方 key 可绕过 |
| `auth_failed`（401/403、知乎 `Code=20001`） | 6h | key 错了，去配置里改 |
| 知乎 `Code=30001` | 1h | 频率限制 |
| 元宝 `ResourceNotFound` → `service_not_opened` | **不冷却** | 那个腾讯云账号没开通服务。故意不冷却：修复方式是去控制台点一下开通，下一次调用就该成功 |

冷却中的源会标 `reason: "cooldown"`，**到期自动重试**，没有任何源会被永久禁用。

## 配置

key 可以写在 `config.json`（已 gitignore），**也可以只放环境变量**——配置项为空时自动读环境变量。

| 环境变量 | 配置项 |
|----------|--------|
| `EXA_API_KEY` | `exa_keys` |
| `YUANBAO_SEARCH_API_KEY` / `TENCENTCLOUD_WSA_APIKEY` | `yuanbao_api_key` |
| `FIRECRAWL_API_KEY` | `firecrawl_keys` |
| `TAVILY_API_KEY` | `tavily_keys` |
| `ZHIHU_ACCESS_SECRET` | `zhihu_access_secret` |
| `GLOBAL_ACCESS_SECRET` | `global_access_secret` |

常用非 key 设置（`config.example.json` 里都有行内注释）：

- `default_top_k` —— 默认返回条数，默认 30
- `cache_ttl_seconds` —— 缓存有效期，默认 86400（24h）
- `enabled_backends` / `disabled_backends` —— 开/关某些源
- `exa_type` —— `auto`（默认）/ `neural` / `keyword` / `fast` / `deep-lite` / `deep` / `deep-reasoning`。`deep-*` 更贵更慢（4~40 秒）
- `exa_num_results` —— 1~100。**基础价只含前 10 条，第 11 条起按条计费**。默认 25 是好选择：多出的 15 条通常本来也会被排序淘汰
- `exa_category` —— `company` / `publication` / `news` / `personal site` / `financial report` / `people`。注意这几类**不支持**时间过滤和 `excludeDomains`
- `exa_fetch_text` —— 拉全文按页计费，默认只要高亮片段（排序够用）
- `tavily_topic` —— `general` / `news` / `finance`
- `news_backends` —— 加一轮 Firecrawl 新闻检索（需要 Firecrawl key）

## 不改代码加新源

```json
"http_sources": [
  {
    "id": "brave",
    "url": "https://api.search.brave.com/res/v1/web/search?q={query}&count=20",
    "headers": {"Accept": "application/json"},
    "secret_env": "BRAVE_API_KEY",
    "auth_header": "Bearer {secret}",
    "method": "GET",
    "results_path": "web.results",
    "fields": {"url": "url", "title": "title", "snippet": "description"},
    "weight": 0.95
  }
]
```

它会以 `http:brave` 的身份参与去重、排序和冷却，和内置源一视同仁。

## 让你的 agent 用上

三种接法，看你的 agent 吃哪一套。

### 方式 A —— MCP（推荐，多数 agent 都支持）

`scripts/mcp_server.py` 是个零依赖的 stdio MCP 服务，暴露三个工具：`search`（搜索）、`estimate`（先报价）、`check`（体检）。任何支持 MCP 的 agent 都能直接调。

**Claude Desktop** —— 编辑 `claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "parallel-search": {
      "command": "python",
      "args": ["/绝对路径/parallel-search/scripts/mcp_server.py"]
    }
  }
}
```

**Cursor** —— 同样的 JSON，写在 设置 → MCP 里。

**Cline / Roo / 其他 VS Code agent** —— 同样 JSON，写进各自的 MCP 设置。

重启客户端后工具自动出现。**第一次运行不需要任何 key** —— Firecrawl 免key 层立刻能应；想用其余源再跑 `--setup`。

### 方式 B —— Agent skill（Claude Code / WorkBuddy）

把仓库 clone 到 skills 目录，agent 会自己发现它：

```bash
# Claude Code
git clone https://github.com/kuangketongxue/parallel-search ~/.claude/skills/parallel-search

# WorkBuddy
git clone https://github.com/kuangketongxue/parallel-search ~/.workbuddy/skills/parallel-search
```

然后进那个目录跑一次 `--setup`。`SKILL.md` 的头信息会告诉 agent 什么时候该用它。

### 方式 C —— 裸 CLI（只要能跑 shell 的 agent 都行）

所有命令都往 stdout 打 JSON，agent 直接调即可：

```bash
python /绝对路径/parallel-search/scripts/parallel_search.py --query "..." --top-k 10
```

### agent 能看到什么

| 工具 | 返回 |
|------|------|
| `search` | 排好序的结果，带 `score`、`sources`（多源交叉命中），以及 `tools_skipped` 说明哪个源没参与 |
| `estimate` | 逐源抓取条数与预估花费，不发任何请求 |
| `check` | 当前哪些源活着 |

agent 每次搜索都该看 `tools_skipped` —— 这是它判断"结果少是问题本身难，还是少配了 key"的唯一依据。

## 排查

| 现象 | 原因 | 解决 |
|------|------|------|
| `primary_backend_missing` | 没配 Exa key | 跑 `--setup --exa-key ...` |
| Firecrawl 报 `ip_blocked` | 你的 IP 像 VPN/代理 | 去 [firecrawl.dev](https://firecrawl.dev) 拿免费 key，或关掉 VPN |
| 报 `plan_cap` | 额度耗尽 | 等月度重置，或升级 |
| 报 `auth_failed` | key 错了 | 重新复制；知乎 token 在 profile 页 |
| 所有源都被跳过 | 代理/网络问题 | 跑 `--check`，再测 `curl https://api.exa.ai` |
| 结果跑题 | 只活了一个源 | 看 `tools_skipped`，补 Exa |

## 前置条件

- Python 3.9+（在 3.13 上开发与实测）
- **零 Python 依赖** —— 只用标准库
- 不需要 Node.js、浏览器扩展或任何外部服务

---

<a name="japanese"></a>

## 日本語

## これは何ですか

**1 コマンドで Agent にすべての検索エンジンを与えます。**

AI Agent 向けのマルチエンジン検索。1 つのクエリを設定済みの全バックエンドへ同時にファンアウトし、マージ・重複排除・**ランキング**します。クォータ切れのバックエンドはクールダウンされ、後で自動的に再試行されます。**恒久的に無効化されるバックエンドはありません。**

```bash
git clone https://github.com/kuangketongxue/parallel-search
cd parallel-search
python scripts/parallel_search.py --setup \
  --exa-key "exa-のキー" \
  --tavily-key "tvly-..." \
  --zhihu-secret "知乎のトークン"

python scripts/parallel_search.py --query "質問" --top-k 20
```

これで完了。設定ファイルの手編集、依存関係のインストール、ブラウザ拡張は不要です。

## クイックスタート

### 0. Python が実際に動くか確認する

`python` コマンドは**何も表示せずに失敗する**ことがあります。Windows の Microsoft Store エイリアスは終了コード 49 で黙り、macOS には `python` が存在しない場合もあります。本リポジトリを疑う前に確認してください：

```bash
python  -c "import sys; print(sys.version)"   # バージョンが出るはず。空白なら NG
python3 -c "import sys; print(sys.version)"
py -3   -c "import sys; print(sys.version)"   # Windows ランチャー
```

以降のすべてのコマンドの `python` は、**バージョンを表示できた方**に置き換えてください。すべて駄目なら Python 3.9+ を導入（`winget install Python.Python.3.12`、`brew install python3`、python.org）。このツールは**外部依存ゼロ**なので、Python の導入＝ツールのインストール完了です。

### 1. キーを取得 —— すべて無料枠があり、カード不要

| エンジン | 取得方法 | 無料枠 |
|---|---|---|
| **Exa**（主ソース） | [dashboard.exa.ai](https://dashboard.exa.ai) → API Keys | 月 $10：小検索（`top_k`≤10）で約 1,400 件、`top_k` 30 なら約 280 件 |
| **元宝搜索**（Tencent、中国語に最強） | [console.cloud.tencent.com/wsapi/index](https://console.cloud.tencent.com/wsapi/index) → サービスを開通 → 「サービス API KEY」を作成（`sk-...`） | 暦月 2,000 回 |
| **Tavily** | [app.tavily.com](https://app.tavily.com) | 月 1,000 クレジット |
| **知乎**（任意・中国語コンテンツ） | [developer.zhihu.com](https://developer.zhihu.com/profile) → Access Secret | 日 1,000 呼び出し |
| **Firecrawl**（任意） | 不要。キーレスで動作 | 月 1,000 クレジット、登録不要 |

**主ソースとして必要なのは Exa だけです。** 他のすべては任意で、カバレッジが広がるだけです。何も設定しなくても Firecrawl のキーレス階級で動作します。

元宝搜索は**1 呼び出し単位の課金**（結果件数ではありません）。**毎暦月の最初の 2,000 回は無料**で、通常利用なら請求は 0 です。2,000 回を超えた分だけ標準版 20 元/1,000 回で課金されます。1 呼び出し課金なのでページサイズは無料、`Cnt` は常に 5 つの正規ステップ（10/20/30/40/50）まで埋めます。

**ローカルでハードキャップ**：skill が暦月ごとに呼び出し回数を数え（`state/yuanbao_quota.json`）、2,000 回に達したらリクエスト自体を送らない —— 送らなければ課金されません。カウントは**リクエスト送信前に**差し引くので、プロセスが落ちても過少計上になりません。サーバが明確に拒否した呼び出し（キー誤り / サービス未開通 / パラメータ不正）は返却されます。タイムアウトと 5xx は返却しません —— すでに処理・課金されている可能性があるためです。安全マージンをとりたい場合は `yuanbao_monthly_limit` を小さく設定してください。ただし上限は 2,000 に丸められるため、無料枠を超える設定にはできません。

### 2. 設定 —— 1 コマンド

```bash
python scripts/parallel_search.py --setup \
  --exa-key "exa-のキー" \
  --yuanbao-key "sk-元宝のキー" \
  --tavily-key "tvly-1つ目" --tavily-key "tvly-2つ目" \
  --zhihu-secret "知乎のトークン"
```

- `--exa-key` / `--tavily-key` / `--firecrawl-key` は**キー 1 つにつき 1 回**指定。`--yuanbao-key` は 1 つだけ
- `--zhihu-secret` は**1 つで十分**。サイト内検索と全体検索で同じトークンを使い回します
- 再実行は**追加のみ**。既存のキーが上書きされることはありません
- `enabled_backends` は許可リストなので、元宝のキーを保存すると**自動的にそのリストへ挿入**されます（Exa の直後）。新ソースを動かすために JSON を手編集する必要はありません
- **貼り付けたキーをその場で実プローブ**し、`verified_backends` / `key_problems` を返します。打ち間違い・期限切れ・レート制限のキーはこの段階で発覚。書き込むだけで検証したくない場合のみ `--no-verify`
- JSON 形式にも対応（Agent から呼び出すのに便利）：

```bash
python scripts/parallel_search.py --setup \
  '{"exa_keys":["..."],"yuanbao_api_key":"sk-...","tavily_keys":["...","..."],"zhihu_access_secret":"..."}'
```

### 3. ヘルスチェック

```bash
python scripts/parallel_search.py --check
```

全バックエンドの稼働状況を出力します。

### 4. 検索

```bash
python scripts/parallel_search.py --query "質問" --top-k 20
```

## コスト制御

フェッチ件数は `top_k` から算出し、固定ページは使いません。まず `--estimate` で見積り（リクエストは発行されません）。

| モード | Exa | Firecrawl | 元宝 | Tavily |
|--------|-----|-----------|------|--------|
| `cheap` | 1.0× `top_k` | 1.5× | 1.2× | 20（固定） |
| `balanced`（既定） | 1.3× | 2.0× | 1.5× | 20 |
| `thorough` | 2.0× | 3.0× | 2.5× | 20 |

`top_k` を超える分は産出ではなく**保険**です：結果は `top_k` で切られ、余裕分は他のバックエンドが脱落したときだけ使われます。米ドル課金は Exa のみ（$0.007 に最初の 10 件、以降 1 件 $0.001）。Firecrawl は量になるほど限界クレジット単価が下がる（実測 10→2、25→6、50→10、100→16）ので広い網を任せられます。元宝は 1 呼び出し課金なのでページを広げても追加費用はかかりません。Tavily は 1 呼び出し 1 クレジット固定なので常に 20 件を取り切ります。`--estimate` は実際のファンアウトと同じ解決関数を読み、実行後は `spend` に実消費を返します。

`--cost`・`--top-k`・有効なバックエンド集合はすべてキャッシュキーに含まれるため、パラメータを変えたときに古いキャッシュが偽の結果を返しません。

## サポートバックエンド

| バックエンド | ウェイト | インスタンス | クエリあたり上限 | キー |
|-------------|---------|------------|----------------|------|
| **Exa** | **1.00（主ソース）** | 最大 N キー | `numResults<=100` | 必須 |
| Firecrawl | 0.95 | 最大 N キー + キーレス 1 | `limit=100` / キーレス `30` | 任意 |
| **元宝搜索（Tencent）** | 0.93 | 1 | `Cnt` ∈ {10,20,30,40,50} | 必須（月 2,000 回無料） |
| Tavily | 0.92 | 最大 N キー | `max_results=20` | 必須 |
| 知乎サイト内検索 | 0.88 | 1 | `count=10` | 任意 |
| グローバル検索 | 0.85 | 1 | `count=20` | 任意 |
| 汎用 HTTP | 設定どおり | 設定どおり | 設定どおり | 依存 |

クエリあたりの生リコール：**Exa 100×N + Firecrawl 100 + 元宝 50 + Tavily 20×N + 知乎 10 + グローバル 20**（重複排除前）。

## コマンド

| コマンド | 用途 |
|---------|------|
| `--setup` + キーフラグ | 全キーを一括書き込みし、**各キーを実プローブ**して本当に使えるバックエンドを報告 |
| `--no-verify` | `--setup` 併用：書き込みのみでプローブ省略（無効キーが初回検索まで隠れる） |
| `--query "..."` | 検索（JSON ペイロードも可） |
| `--top-k N` | 返す件数。未指定なら config の `default_top_k` |
| `--cost MODE` | `cheap` / `balanced`（既定）/ `thorough` — `top_k` の上で各バックエンドが何倍取るか |
| `--estimate` | 先に見積り：各バックエンドの取得件数と消費量。**リクエストは発行しない** |
| `--no-cache` | 24h キャッシュを回避 |
| `--check` | 全バックエンドのヘルスプローブ（最小ページでprobe、消費はほぼゼロ） |
| `--list-backends` | バックエンド・ウェイト・認証情報＋今回のフェッチ計画 |
| `--out FILE` | 結果をファイルにも保存 |
| `--timeout N` | ファンアウトのデッドライン（秒）、既定 90 |

## 出力フィールドの読み方

- `score` —— 関連度スコア、降順
- `sources` —— この URL を返した全バックエンド。**複数ならクロスソース一致**で、単一エンジンより強いシグナル
- `tools_skipped` —— **必ず確認してください**。`reason` が各ソースの脱落理由を示します：
  - `no_key` / `no_secret` —— 認証情報なし（障害ではない）
  - `auth_failed` —— キーが無効（`hint` フィールド付き）
  - `plan_cap` —— クレジットまたはプラン上限切れ（HTTP 402 / 432 / 433）
  - `rate_limited` —— リクエスト過多（HTTP 429）
  - `cooldown` —— 以前失敗してクールダウン中、**自動的に再試行されます**
  - `ip_blocked` / `keyless_ip_blocked` —— プロバイダがあなたの IP を VPN/プロキシと判断。キー取得で解消
  - `timeout` —— デッドライン超過
  - `empty` —— 正常応答だが今回は結果ゼロ
  - `bad_response` / `bad_spec` —— 応答を解釈できない、または `http_sources` の設定不正
- `primary_backend_missing` —— Exa が参加していないことを示します

## ランキング

```
score = (0.42·語句カバレッジ + 0.20·タイトルカバレッジ + 0.18·順位減衰 + 0.20·コンセンサス) × バックエンド重み
```

- **語句カバレッジ** —— クエリがタイトル+スニペットにどれだけ含まれるか
- **タイトルカバレッジ** —— 同じ加重。タイトルヒットはより強いシグナル
- **順位減衰** —— そのバックエンドの元の結果リスト内の位置
- **コンセンサス** —— 何個のバックエンドが同じ URL を返したか

CJK クエリは文字バイグラムで解析するため、分詞ライブラリ不要で正しく並び替わります。

## クールダウン区分

失敗は一律に扱いません——**誤った修正提案は何もしないより悪い**：

| 失敗 | クールダウン | 実際の意味 |
|------|-------------|-----------|
| `rate_limited`（429） | `Retry-After`、なければ 1 時間 | リクエスト過密。後で再試行 |
| `plan_cap`（402 / 432 / 433） | 24 時間 | クレジット/プラン上限切れ。Exa の残高ゼロも 402 |
| `ip_blocked` | 24 時間 | IP が VPN/プロキシと判定。公式キーで回避可能 |
| `auth_failed`（401/403、知乎 `Code=20001`） | 6 時間 | キーが無効。config を修正 |
| 知乎 `Code=30001` | 1 時間 | 頻度制限 |
| 元宝 `ResourceNotFound` → `service_not_opened` | **なし** | その Tencent Cloud アカウントでサービス未開通。意図的にクールダウンしません（コンソールで開通すれば次の実行で成功するため） |

クールダウン中のバックエンドは `reason: "cooldown"` で報告され、期限一到で**自動的に再試行されます**。

## 設定

キーは `config.json`（gitignore 済み）**または** 環境変数に置けます。config の値が空の場合は環境変数が使われます。

| 環境変数 | 設定キー |
|----------|---------|
| `EXA_API_KEY` | `exa_keys` |
| `YUANBAO_SEARCH_API_KEY` / `TENCENTCLOUD_WSA_APIKEY` | `yuanbao_api_key` |
| `FIRECRAWL_API_KEY` | `firecrawl_keys` |
| `TAVILY_API_KEY` | `tavily_keys` |
| `ZHIHU_ACCESS_SECRET` | `zhihu_access_secret` |
| `GLOBAL_ACCESS_SECRET` | `global_access_secret` |

主な非キー設定（`config.example.json` にインラインコメント）：

- `default_top_k` —— 既定の件数、既定 30
- `cache_ttl_seconds` —— キャッシュ有効期間、既定 86400（24h）
- `enabled_backends` / `disabled_backends` —— ソースの有効/無効
- `exa_type` —— `auto`（既定）/ `neural` / `keyword` / `fast` / `deep-lite` / `deep` / `deep-reasoning`。`deep-*` は費用と時間（4〜40秒）が増える
- `exa_num_results` —— 1〜100。基本料金に最初の 10 件が含まれ、11 件目以降は件単位課金。25 が推奨
- `exa_category` —— `company` / `publication` / `news` / `personal site` / `financial report` / `people`。これらのカテゴリは日付フィルタと `excludeDomains` に**非対応**
- `exa_fetch_text` —— 全文はページ単位課金。既定は highlights のみで十分
- `tavily_topic` —— `general` / `news` / `finance`

## コード変更なしでバックエンド追加

```json
"http_sources": [
  {
    "id": "brave",
    "url": "https://api.search.brave.com/res/v1/web/search?q={query}&count=20",
    "headers": {"Accept": "application/json"},
    "secret_env": "BRAVE_API_KEY",
    "auth_header": "Bearer {secret}",
    "method": "GET",
    "results_path": "web.results",
    "fields": {"url": "url", "title": "title", "snippet": "description"},
    "weight": 0.95
  }
]
```

`http:brave` として組み込みバックエンドと同一の重複排除・ランキング・クールダウン処理に参加します。

## Agent への接続

エージェントが話せる方法に応じて 3 通り。

### 方法 A —— MCP（推奨・多くのエージェントが対応）

`scripts/mcp_server.py` は依存ゼロの stdio MCP サーバーで、`search`・`estimate`・`check` の 3 ツールを提供します。

**Claude Desktop** —— `claude_desktop_config.json` を編集：

```json
{
  "mcpServers": {
    "parallel-search": {
      "command": "python",
      "args": ["/絶対パス/parallel-search/scripts/mcp_server.py"]
    }
  }
}
```

**Cursor** —— 同じ JSON を 設定 → MCP に。

**Cline / Roo / 他の VS Code エージェント** —— 同じ JSON を各 MCP 設定へ。

クライアント再起動後、ツールが自動的に現れます。**初回実行にキーは不要**です。Firecrawl のキーレス階級が即座に応答します。他のソースを使う場合は `--setup` を実行してください。

### 方法 B —— Agent スキル（Claude Code / WorkBuddy）

skills ディレクトリに clone すると、エージェントが自動発見します：

```bash
# Claude Code
git clone https://github.com/kuangketongxue/parallel-search ~/.claude/skills/parallel-search

# WorkBuddy
git clone https://github.com/kuangketongxue/parallel-search ~/.workbuddy/skills/parallel-search
```

そのディレクトリで `--setup` を一度実行します。`SKILL.md` のフロントマターがエージェントに使用タイミングを伝えます。

### 方法 C —— 素の CLI（shell を実行できる任意のエージェント）

全コマンドが stdout に JSON を出力するため、直接呼び出せます：

```bash
python /絶対パス/parallel-search/scripts/parallel_search.py --query "..." --top-k 10
```

### エージェントが得るもの

| ツール | 戻り値 |
|--------|--------|
| `search` | 順位付けされた結果。`score`・`sources`（クロスエンジン一致）と、参加しなかったバックエンドを説明する `tools_skipped` |
| `estimate` | バックエンド別の取得件数と推定コスト。リクエストは発行しない |
| `check` | 現在稼働中のバックエンド |

エージェントは毎回 `tools_skipped` を読むべきです。結果が少ないのが質問の難しさか、キー不足かの唯一の判断材料です。

## トラブルシューティング

| 症状 | 原因 | 対処 |
|------|------|------|
| `primary_backend_missing` | Exa キーなし | `--setup --exa-key ...` |
| Firecrawl が `ip_blocked` | IP が VPN/プロキシと判定 | [firecrawl.dev](https://firecrawl.dev) で無料キー取得、または VPN を切る |
| `plan_cap` | クレジット切れ | 月次リセットを待つかアップグレード |
| `auth_failed` | キー無効 | 再コピー。知乎トークンは profile ページ |
| 全バックエンドがスキップ | プロキシ/ネットワーク | `--check` とし `curl https://api.exa.ai` を確認 |
| 結果が的外れ | 生存ソースが 1 つだけ | `tools_skipped` を確認し Exa を追加 |

## 前提条件

- Python 3.9+（3.13 で開発・検証）
- Python 依存ゼロ —— 標準ライブラリのみ
- Node.js、ブラウザ拡張、外部サービス不要

---

## License

MIT