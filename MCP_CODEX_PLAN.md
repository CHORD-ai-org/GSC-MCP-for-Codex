# MCP_CODEX_PLAN.md — Codex GSC Plugin 独立仓：代码迁移与复用规划

Status: `DECIDED` — 2026-11-28（MC-1~5 全落；MC-4 模型驱动一环待 codex login，其余全链实证）。目标仓：`D:\github projects\GSC MCP for Codex`。
定位：**codex 宿主的 GSC 接入插件**（stdio MCP server 单包，npx 可跑）；
数据契约=GSC 侧 `AGENT_ACCESS_DESIGN` 的 v1 冻结面（foragents.md §3.5）。

## 0. 可抽取性审计（代码实勘，2026-11-28）

| 文件 | 依赖 | 结论 |
|---|---|---|
| `GSC/server/mcp/tools.ts`（110 行：9 工具 schema+安全标注+SERVER_INFO） | **零 import** | ✅ 整搬 |
| `GSC/server/mcp/index.ts`（stdio JSON-RPC+createMcpHandler+prompts/resources） | 仅 `node:readline` + `./tools.ts` | ✅ 整搬（**零 GSC 内部依赖**，天然可抽） |
| `mcp.test.ts`（mock 10 测：握手/路由/错误分流/标注/分页） | 只 import handler | ✅ 整搬 |
| `mcp_stdio_e2e.test.ts`（真子进程+HTTP 桩 1/1） | 只 spawn 入口+node http | ✅ 整搬（spawn 目标改 bin） |
| `mcp_real.test.ts`（×真实 router 3/3：v1 别名真证/提案真写/投影） | createApiRouter+repos | ❌ **留 GSC**（它测的是 GSC router 行为，不是插件） |
| `foragents.md` §3（MCP 接入/配置片段/9 工具清单） | 文档 | 📄 复用为新仓 README 核心 |

## 1. 迁移/复用矩阵

| 产物 | 动作 | 单源归属 |
|---|---|---|
| tools.ts / index.ts（handler） | **move**（新仓为单源） | 新仓 |
| mock 测试 + stdio e2e 测试 | **move**（随代码走） | 新仓 |
| mcp_real.test.ts（真链） | **stay**（import 新仓薄壳） | GSC |
| GSC `npm run mcp` | **薄壳 re-export**：`server/mcp/index.ts` → `export * from 'gsc-mcp-codex'` | GSC（薄） |
| foragents §3 契约文档 | **copy+裁剪**（README 自包含） | 双仓各持（契约文本同源抄） |
| `/api/meta/mcp` 同源机制 | **stay**（GSC 端点）；新仓 README 注明漂移守门在 GSC 测试 | GSC |
| 投影 schema（四问+boundary） | **stay**（实现全在 GSC 服务端）；新仓只**透传**返回 | GSC |

**原则**：新仓=**纯客户端适配层**（协议壳+工具面），不含任何 GSC 业务实现——
所有智能在服务端（投影/提案/检索），插件只做协议与契约透传。这保证插件永不与
GSC 内部演进耦合（v1 冻结面就是它们之间唯一的线）。

## 2. 新仓结构

```
GSC MCP for Codex/
  package.json          # name: gsc-mcp-codex, bin: { gsc-mcp-codex }, zero runtime deps, node>=20
  tsconfig.json         # NodeNext, erasableSyntaxOnly（与 GSC 同纪律）
  src/tools.ts          # 9 工具 schema + 安全标注（整搬）
  src/index.ts          # createMcpHandler + prompts/resources（整搬）
  src/bin.ts            # stdio 入口（readline 循环；env: GSC_API_URL/GSC_API_TOKEN）
  test/mcp.test.ts      # mock 10 测（整搬）
  test/mcp_stdio_e2e.test.ts  # 真子进程 e2e（整搬）
  scripts/setup-codex.mjs     # 输出 ~/.codex/config.toml 片段（默认只打印，不写盘）
  README.md             # 三步接入：建 PAT→配置→验证 tools/list=9
  CHANGELOG.md
```

## 3. codex 特化（F2 格式核对项，执行时逐家核对官方文档）

- `~/.codex/config.toml` 的 `[mcp_servers.gsc]` 段形态（command/args/env）——
  **执行前核对 codex 当前官方文档**（防过期示例），README/脚本按核对结果落。
- 验证协议（真机）：注册 → `tools/list`=9 → `gsc_search` 真调 → `gsc_propose`
  造提案 → 人裁决落库 → 记录进档。

## 4. 执行分批

| 批 | 内容 | 出口 |
|---|---|---|
| MC-1 | 立仓骨架+tools/index 整搬+两测试搬 | ✅（新仓 11/11，tsc=0） |
| MC-2 | GSC 侧接回：同步脚本（mcp:sync/--check 防漂移）——单源=新仓，GSC vendored 拷贝 | ✅（check 全一致；GSC 全量绿） |
| MC-3 | codex 特化：README 三步+setup 脚本（只打印）+config 片段核对 | ✅（格式已核对 codex 2026 文档：mcp_servers/env_vars/密钥不落盘） |
| MC-4 | 真机注册验证（验证协议全链） | 🟡 注册✓（codex mcp add/get，enabled+stdio+env 脱敏可见）+协议真链✓（真子进程×真 API：search 命中/propose 出提案/accept 落库）；**模型驱动 round-trip 待 codex login**（本机 Not logged in） |
| MC-5 | 版本发布形态（git 依赖 or npm）+CHANGELOG+契约版本=v1 对齐 | ✅（git URL 分发=CHORD-ai-org/GSC-MCP-for-Codex；README 真 URL；CHANGELOG 记录；npm 发布后置） |

## 5. 任务卡（七项）

1. **Purpose** codex 用户一条命令接 GSC——插件独立分发、独立演进，契约走 v1 冻结面。
2. **Scope** 迁移 handler/tools/测试 + codex 配置特化 + GSC 薄壳接回；不含服务端实现。
3. **Interacts** GSC/server/mcp/*（迁出）· GSC/package.json（脚本）· 新仓 src/test · codex 配置面。
4. **Does not own** GSC 服务端 · 投影/提案实现 · codex 本体 · 其他宿主（opencode/WorkBuddy 另仓）。
5. **User flow** codex 用户：GSC 设置里建 PAT → 跑 setup/粘贴片段 → 重启 codex → 问 codex
   "看看我的 GSC" → tools/list 9 工具 → 画像投影/提案全链。
6. **Minimum** MC-1+MC-2（独立可跑+GSC 零损失）。
7. **Test method** 新仓 vitest（mock+stdio e2e）· GSC 全量回归 · 真机验证记录。

## 6. 待确认

1. 分发形态：**git 依赖**（GSC package.json 指 GitHub 仓，零发布流程，推荐 v1）还是 npm 发布？
2. GSC 薄壳保留（推荐：npm run mcp 与 mcp_real 真链测试零改动）还是完全切换调用方式？
3. setup-codex.mjs 默认**只打印**配置片段（推荐——不主动改用户 codex 配置）还是可 --write？
