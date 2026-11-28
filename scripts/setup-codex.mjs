#!/usr/bin/env node
/* MC-3：生成 codex 配置片段（只打印不写盘——不主动改用户 codex 配置）。
   格式已核对 codex 2026 文档：[mcp_servers.NAME] command/args/env_vars。 */
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(root, 'src', 'index.ts').replace(/\\/g, '/');

console.log('# ── 方式 A：codex CLI 一条命令 ──');
console.log(`codex mcp add gsc -- node "${entry}"`);
console.log('');
console.log('# ── 方式 B：~/.codex/config.toml 片段 ──');
console.log(`[mcp_servers.gsc]
command = "node"
args = ["${entry}"]
env_vars = ["GSC_API_URL", "GSC_API_TOKEN"]
startup_timeout_sec = 20
`);
console.log('# 记得先在 shell 里 export GSC_API_TOKEN / GSC_API_URL（密钥不落盘）。');
console.log('# 验证：重启 codex → /mcp 查看 gsc → tools/list 应见 9 个工具。');
