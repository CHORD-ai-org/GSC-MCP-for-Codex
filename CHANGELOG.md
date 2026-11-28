# Changelog

## 0.3.0 — 2026-11-28
- 立仓：从 GSC 仓迁移 MCP 适配层（tools.ts/index.ts 整搬，零 GSC 内部依赖）。
- 测试随迁：mock 10 测 + stdio 真机 e2e（真子进程+真 socket），11/11 绿。
- codex 特化：README 三步接入（格式已核对 codex 2026 文档）+ setup-codex.mjs（只打印）。
- 契约：v1 冻结面（/api/v1/*）；gsc_get_cluster 出画像投影（四问+boundary）。
- 单源：本仓为单源；GSC 侧 vendored 拷贝经 mcp:sync 同步（mcp:sync-check 防漂移）。
- 发布形态（MC-5）：git URL 分发（github.com/CHORD-ai-org/GSC-MCP-for-Codex），npm 发布后置。
