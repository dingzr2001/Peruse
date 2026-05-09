# Peruse

> **为阅读障碍 / 注意力缺陷人群和深度阅读者设计的开源 PDF 阅读器**

Peruse 不只是一个 PDF 查看工具——它通过句子级聚焦、可定制主题装饰和 AI 对话辅助，帮助你在阅读时保持专注、降低认知负荷。

---

## 功能

### 已实现（MVP）

| 功能 | 说明 |
|------|------|
| **基础 PDF 阅读** | 打开本地 PDF、翻页、缩放、文本选择与复制 |
| **主题装饰** | 森林、宇宙、咖啡馆、极简四套视觉主题，改变页面周围的装饰与配色，不影响 PDF 内容渲染 |
| **Sentence Focus（句子聚焦）** | 以句子为单位高亮当前阅读位置；非当前内容灰化降对比度；方向键切换句子；支持中英文 |
| **AI 对话辅助** | 选中文本后一键"解释 / 翻译 / 总结"；自由提问；BYOK 模式（自带 API Key） |
| **对话历史** | 每个 PDF 文件关联独立的对话历史，本地持久化 |

### 不在 MVP 范围内

- 公式识别（LaTeX 转换）
- PDF 编辑与注释
- 云同步
- 整本书 RAG 检索

---

## 技术栈

| 层 | 技术 |
|---|---|
| 桌面框架 | [Tauri 2.x](https://v2.tauri.app/) |
| 前端 | React 18 + TypeScript（strict 模式） |
| PDF 渲染 | [PDF.js](https://mozilla.github.io/pdf.js/) via `react-pdf` |
| UI 组件 | Tailwind CSS + shadcn/ui（按需引入） |
| 状态管理 | Zustand |
| 本地存储 | SQLite（`tauri-plugin-sql`）对话历史；`@tauri-apps/plugin-store` 用户设置 |
| API Key 安全存储 | 系统 keyring（`tauri-plugin-keychain` / `keyring` crate） |
| LLM 请求 | OpenAI 兼容接口；HTTP 请求经 Rust 层（`reqwest`）转发，避免 CORS |
| Token 计数 | `gpt-tokenizer` |
| 测试 | Vitest（单元测试）；Playwright（端到端，第二阶段） |
| 代码规范 | ESLint + Prettier + Husky pre-commit |

---

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) 20+
- [Rust](https://www.rust-lang.org/tools/install) 1.77+（Tauri 2.x 要求）
- [Tauri CLI](https://v2.tauri.app/start/prerequisites/)：`cargo install tauri-cli`
- 平台依赖：macOS 无需额外安装；Linux 需要 `webkit2gtk`；Windows 需要 WebView2

```bash
# 克隆仓库
git clone https://github.com/your-org/peruse.git
cd peruse

# 安装前端依赖
npm install

# 开发模式启动（同时启动 Vite 和 Tauri）
npm run tauri dev

# 生产构建
npm run tauri build
```

### 配置 AI 功能

首次启动后，进入 **设置 → AI 配置**，填写：

- **Base URL**：你的 OpenAI 兼容 endpoint（如 `https://api.openai.com/v1`）
- **API Key**：将加密存储在系统 keyring，不写入任何文件
- **模型名**：如 `gpt-4o`、`deepseek-chat`、`moonshot-v1-8k`

填写后点击"测试连接"确认可用。

---

## 项目结构

```
src/
  app/              # 路由、全局 Provider
  features/
    pdf-viewer/     # PDF 渲染与交互
    sentence-focus/ # 句子级聚焦模式
    themes/         # 主题装饰系统
    chat/           # AI 对话
  shared/           # 跨 feature 公共组件、hooks、工具函数
  config/           # 集中配置（超时、默认值等）
  types/            # 全局领域类型
  store/            # Zustand stores
src-tauri/          # Rust 后端（文件系统、安全存储、LLM 请求转发）
```

完整架构说明见 [ARCHITECTURE.md](./ARCHITECTURE.md)。

---

## 贡献指南

欢迎 PR 和 Issue！贡献前请先阅读 [ARCHITECTURE.md](./ARCHITECTURE.md) 了解模块边界约束。

### 提交规范

遵循 [Conventional Commits](https://www.conventionalcommits.org/)：

```
feat: 添加宇宙主题
fix: 修复句子切分在中文标点后断裂的问题
refactor: 将 context builder 提取为纯函数
docs: 补充 Chat feature 数据流说明
test: 为 tokenizer 添加边界用例
chore: 升级 Tauri 到 2.1
```

### 本地测试

```bash
# 单元测试
npm run test

# 类型检查
npm run typecheck

# Lint
npm run lint
```

---

## 许可证

[MIT](./LICENSE)
