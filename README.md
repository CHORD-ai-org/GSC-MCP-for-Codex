# GSC MCP for Codex

**MCP plugin that connects Codex to GSC** — a stdio JSON-RPC server exposing 9 tools over GSC's v1 frozen contract (`/api/v1/*`). Zero runtime dependencies.

Contract: **read freely, write only via proposals, and every projection carries its boundaries** (`boundary.absent` = "this cannot be answered here").

## Quick start

```bash
# 1. Create a PAT in GSC (Settings → Connections), then export it (never commit it):
export GSC_API_TOKEN="<your PAT>"
export GSC_API_URL="http://127.0.0.1:8788"

# 2. Register with Codex:
git clone https://github.com/CHORD-ai-org/GSC-MCP-for-Codex.git
codex mcp add gsc -- node "$(pwd)/GSC-MCP-for-Codex/src/index.ts"

# 3. Restart Codex, open /mcp, and ask it: "look at my GSC"
```

`tools/list` should show **9 tools**. `gsc_get_cluster` returns a **profile projection** (four questions + boundary); `gsc_propose` creates a pending proposal that a human accepts before anything lands.

<details>
<summary>Manual config (<code>~/.codex/config.toml</code>)</summary>

```toml
[mcp_servers.gsc]
command = "node"
args = ["<absolute-path-to-cloned-repo>/src/index.ts"]
env_vars = ["GSC_API_URL", "GSC_API_TOKEN"]   # forwarded from shell; keys never written to disk
startup_timeout_sec = 20
```

Run `node scripts/setup-codex.mjs` to print this snippet (print-only, never writes your config).

</details>

## Tools & contract

| Tool | R/W | Returns |
|---|---|---|
| `gsc_get_user_profile` | read | User profile (confirmed values only — inference is never merged in) |
| `gsc_get_chunk` / `gsc_list_chunks` / `gsc_search` | read | Chunk text / list / search |
| `gsc_browse_clusters` / `gsc_get_cluster` | read | Index / **profile projection** (four asks + boundary) |
| `gsc_browse_contexts` / `gsc_get_context` | read | Context index / detail |
| `gsc_propose` | **write (proposal only)** | Pending proposal; a human accepts before it lands |

Projection semantics (`vision` = `inferred`, `position` = `confirmed_only`, `boundary` three tiers) are specified in the GSC repo: `docs/agents/foragents.md` §3.5.

## Development

```bash
npm install        # devDeps only (vitest / typescript)
npm test           # 10 mock tests + stdio end-to-end (real child process + real socket)
npm run check      # tsc
```

Source-of-truth note: **this repo is the single source** of the MCP adapter layer. The GSC repo keeps a vendored copy in `server/mcp/`, synced via `npm run mcp:sync` (`mcp:sync-check` detects drift). All intelligence (projections, proposals, search) lives server-side in GSC — this package only speaks the protocol and passes the contract through.

---

## 中文：三步接入

### 1. 在 GSC 里建 PAT

GSC → 设置 → 连接 → 创建令牌（或 `POST /api/tokens`）。令牌放环境变量（**不要写进 config.toml**）：

```bash
export GSC_API_TOKEN="<你的 PAT>"
export GSC_API_URL="http://127.0.0.1:8788"
```

### 2. 配置 codex

方式 A（CLI 一条命令）：

```bash
git clone https://github.com/CHORD-ai-org/GSC-MCP-for-Codex.git
codex mcp add gsc -- node "$(pwd)/GSC-MCP-for-Codex/src/index.ts"
```

方式 B（`~/.codex/config.toml`）：见上方折叠块。`node scripts/setup-codex.mjs` 可打印片段（只打印不写盘）。

### 3. 验证

重启 codex → TUI `/mcp` 查看 gsc → 问「看看我的 GSC」：
`tools/list` 应见 9 工具；`gsc_search` 真调出真结果；`gsc_get_cluster` 返回画像投影（四问+boundary）；`gsc_propose` 造提案 → 回 GSC 提案面裁决 → 落库（写红线：机器只提案）。
