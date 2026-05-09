# Peruse — 架构说明

本文档面向贡献者和二次开发者，阐述项目的架构约束、模块边界和关键数据流。**读代码之前请先读这份文档。**

---

## 整体架构

FocusReader 是一个 Tauri 桌面应用。Tauri 将 Rust 进程（后端）和 WebView（前端）组合在一起。

```
┌─────────────────────────────────────────────────┐
│                  WebView（前端）                  │
│                                                   │
│  React App                                        │
│  ┌──────────────┐  ┌────────────────────────────┐ │
│  │  pdf-viewer  │  │         chat               │ │
│  │  feature     │  │         feature            │ │
│  └──────────────┘  └────────────────────────────┘ │
│  ┌──────────────┐  ┌────────────────────────────┐ │
│  │sentence-focus│  │         themes             │ │
│  │  feature     │  │         feature            │ │
│  └──────────────┘  └────────────────────────────┘ │
│            ↕ Tauri invoke / event                 │
└─────────────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────────────┐
│                  Rust 进程（后端）                │
│                                                   │
│  commands/                                        │
│  ├── fs.rs         文件系统操作（打开 PDF）        │
│  ├── storage.rs    API Key 加密读写（keyring）     │
│  └── llm.rs        LLM HTTP 请求转发（reqwest）    │
└─────────────────────────────────────────────────┘
```

### 为什么 LLM 请求走 Rust 层？

1. **CORS**：Tauri WebView 在不同平台对跨域策略不一致，Rust 进程直接发 HTTP 不受此限制。
2. **超时与重试**：统一在 Rust 层用 `reqwest` 配置，前端不需要重复处理。
3. **流式响应**：`reqwest` 可以读 `text/event-stream`，通过 Tauri event 逐 chunk 发给前端，无需前端自己处理 `ReadableStream` 分帧逻辑。

---

## 目录结构

```
src/
  app/                      # 应用级：路由、全局 Provider 组合
    App.tsx
    providers.tsx
  
  features/                 # 按功能切分，每个 feature 自包含
    pdf-viewer/
      components/           # PdfViewer、PageRenderer、Toolbar 等
      hooks/                # usePdfDocument、usePageNavigation
      services/             # pdfLoader.ts（PDF.js 调用的薄封装）
      types.ts
      index.ts              # ← feature 对外唯一入口
    
    sentence-focus/
      components/           # FocusOverlay（高亮覆盖层）、BoundaryMarker
      hooks/                # useSentenceFocus、useKeyboardNav
      services/             # segmenter.ts（Intl.Segmenter 封装）
                            # textMapper.ts（TextItem → 句子 bounding box 映射）
      types.ts
      index.ts
    
    themes/
      components/           # ThemeDecorator（包裹 PDF 页面的装饰层）
      themes/               # minimal.ts / forest.ts / cosmos.ts / cafe.ts
      types.ts
      index.ts
    
    chat/
      components/           # ChatPanel、MessageList、MessageInput、SettingsForm
      hooks/                # useChat、useConversations
      providers/            # openai-compatible.ts（MVP 唯一 provider）
      config/               # configStore.ts（读写 endpoint/model）、testConnection.ts
      prompts/              # explain.ts / summarize.ts / translate.ts
      context/              # builder.ts（纯函数）、tokenizer.ts
      storage/              # conversations.ts（SQLite 持久化）
      types.ts
      index.ts
  
  shared/
    components/             # Button、Dialog 等 shadcn/ui 包装
    hooks/                  # useDebounce、useLocalStorage 等
    utils/                  # 纯函数工具
    lib/                    # 第三方库薄封装（如 PDF.js 版本适配）
  
  config/
    constants.ts            # LLM_TIMEOUT_MS、MAX_CONTEXT_TOKENS、等
    models.ts               # 已知模型列表与默认参数（仅供 UI 提示，不做限制）
  
  types/
    pdf.ts                  # PdfDocument、PageInfo、TextItem
    chat.ts                 # Message、Conversation、ChatChunk
    theme.ts                # Theme、ThemeId
  
  store/
    pdfStore.ts             # 当前打开的文件、页码、缩放级别
    chatStore.ts            # 当前对话、消息列表
    settingsStore.ts        # 主题、Sentence Focus 开关、LLM 配置（Key 除外）

src-tauri/
  src/
    main.rs
    lib.rs
    commands/
      mod.rs
      fs.rs                 # open_pdf、read_pdf_bytes
      storage.rs            # get_api_key、set_api_key（keyring）
      llm.rs                # stream_chat_completion（reqwest + SSE）
```

---

## 模块边界约束

这些规则保证各 feature 可以独立重构，不产生隐式耦合。

### 规则一：Feature 间只通过 `index.ts` 通信

```
✅ import { useSentenceFocus } from '@/features/sentence-focus';
❌ import { textMapper } from '@/features/sentence-focus/services/textMapper';
```

`index.ts` 是每个 feature 的契约面。修改内部结构时，只要保持 `index.ts` 导出不变，其他 feature 不受影响。

### 规则二：`shared/` 不得 import `features/`

依赖方向严格单向：

```
features/ → shared/ → config/ / types/
```

如果发现 `shared/` 里的代码需要引用某个 feature，说明它应该放在对应 feature 里，或者提升到 `types/`。

### 规则三：LLM Provider 实现统一接口

```typescript
// src/types/chat.ts
export type LLMProvider = {
  readonly id: string;
  readonly name: string;
  /**
   * 发起流式对话请求。
   * @throws {LLMError} 当 API 返回错误或网络失败时
   */
  chat(messages: Message[], options: ChatOptions): AsyncIterable<ChatChunk>;
};
```

MVP 只有 `openai-compatible.ts` 一个实现。增加新 provider = 新增一个文件 + 在注册表里加一行，不改其他逻辑。

### 规则四：上下文组装必须是纯函数

```typescript
// src/features/chat/context/builder.ts
export function buildContext(input: ContextInput): ContextPayload {
  // 不读 store，不发请求，只做纯计算
}
```

纯函数保证可测试性：无副作用，输入确定输出确定。

---

## 关键数据流

### 1. 打开 PDF

```
用户点击"打开文件"
  → Tauri file-picker dialog（前端触发）
  → invoke('open_pdf', { path })（Rust 验证路径可读）
  → pdfStore.setDocument(path)
  → usePdfDocument hook 调用 PDF.js 加载
  → PageRenderer 渲染 canvas + TextLayer
```

### 2. Sentence Focus 流程

```
PDF 页面渲染完成，TextLayer 生成 TextItem[]
  → textMapper.mapTextItemsToSentences(items)
      使用 Intl.Segmenter('und', { granularity: 'sentence' })
      将连续 TextItem 拼接成句子，并记录每个句子的 bounding box 列表
  → useSentenceFocus 持有当前句子 index
  → FocusOverlay 根据 bounding box 绘制高亮层和边界标记
  → 用户按方向键 → useSentenceFocus 更新 index → 覆盖层重绘
```

**跨行句子处理**：一个句子可能跨多个 `TextItem`（换行），`textMapper` 会将同一句子的所有 bounding box 收集为数组，`FocusOverlay` 对每个 box 单独渲染高亮片段。

**扫描版 PDF 降级**：PDF.js 的 `textContent.items` 为空时，`textMapper` 返回 `{ isScanned: true, sentences: [] }`，UI 显示提示横幅，不抛异常。

### 3. AI 对话流程

```
用户选中文本 → selectedText 写入 chatStore
  → 点击"解释" → buildContext({ selectedText, pageText, conversationHistory })
  → invoke('stream_chat_completion', { request_id, request })（Rust 发 reqwest 请求）
  → Rust 读 SSE 流，逐 chunk emit Tauri event
  → 前端监听 event，追加到 MessageList
  → 流结束后 saveConversation()（SQLite 持久化）
```

#### Rust ↔ 前端流式事件契约

每次对话请求生成一个 `request_id`（前端生成的 UUID），所有事件都携带它，用于区分并发场景（虽然 MVP 同一时刻只允许一个活跃流，但这样设计可以避免事件串台）：

| 事件名 | Payload | 含义 |
|--------|---------|------|
| `chat:chunk` | `{ request_id: string, text: string }` | SSE delta，追加到当前消息 |
| `chat:done` | `{ request_id: string }` | 流正常结束 |
| `chat:error` | `{ request_id: string, code: LLMErrorCode, message: string }` | 流中出现错误 |

**并发策略（MVP）**：同一时刻只允许一个活跃对话流。前端发起新请求前，先 invoke `cancel_stream` 取消当前流；Rust 收到后中断 `reqwest` 响应体读取，不再 emit 后续 event。UI 上新请求覆盖旧请求的消息气泡，不做队列排队。

### 4. API Key 安全存储

```
用户在 SettingsForm 填写 API Key
  → invoke('set_api_key', { key })
  → Rust 调用系统 keyring 加密存储（不写文件）

应用启动 / 发起请求前
  → invoke('get_api_key')
  → Rust 从 keyring 读取，返回给前端（仅在内存中短暂存在）
```

API Key **绝不**出现在：`localStorage`、SQLite、JSON 配置文件、日志。

---

## 数据库 Schema

对话历史使用 SQLite，建两张表：

```sql
CREATE TABLE conversations (
  id          TEXT    PRIMARY KEY,  -- UUID v4
  pdf_path    TEXT    NOT NULL,     -- PDF 文件绝对路径，用于关联
  title       TEXT    NOT NULL,     -- 显示用标题（默认取文件名）
  created_at  INTEGER NOT NULL,     -- Unix 时间戳（毫秒）
  updated_at  INTEGER NOT NULL      -- 最后一条消息的时间，用于排序
);

CREATE TABLE messages (
  id              TEXT    PRIMARY KEY,  -- UUID v4
  conversation_id TEXT    NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role            TEXT    NOT NULL,     -- 'user' | 'assistant'
  content         TEXT    NOT NULL,     -- 消息正文
  selected_text   TEXT,                 -- 触发此消息的选中文本（user 消息才有）
  page_number     INTEGER,              -- 选中文本所在页（user 消息才有）
  created_at      INTEGER NOT NULL
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_conversations_pdf_path   ON conversations(pdf_path);
```

**设计说明**：
- `conversations.pdf_path` 存绝对路径；文件移动后历史会断联，MVP 阶段不处理此情况（记录在 TODO）。
- `messages.role` 只有 `user` / `assistant` 两种，system prompt 在运行时构建，不持久化。
- `ON DELETE CASCADE` 保证删除对话时消息一并清理，不留孤儿行。

---

## 错误处理规范

所有错误分两层处理：

| 层 | 职责 |
|---|---|
| Rust 层 | 将 HTTP 状态码、网络错误转换为结构化 `AppError`，包含 `code`（见下表）和英文 `message` |
| 前端层 | 根据 `code` 将错误转换为用户可读的**中文**提示，显示在 UI 上（不向用户暴露 HTTP 状态码） |

#### 错误码完整列表

| `LLMErrorCode` | 触发场景 | 对应 HTTP / 系统状态 |
|----------------|---------|-------------------|
| `UNAUTHORIZED` | API Key 无效或未传 | 401 / 403 |
| `MODEL_NOT_FOUND` | 模型名不存在 | 404（且 path 含 `/models/` 或 body 提示 model） |
| `RATE_LIMITED` | 请求配额耗尽 | 429 |
| `INVALID_BASE_URL` | URL 格式错误或连接被拒绝（refused） | URL 解析失败 / `reqwest::Error::Connect` |
| `TIMEOUT` | 请求超时（超过 `LLM_TIMEOUT_MS`） | `reqwest::Error::TimedOut` |
| `SERVER_ERROR` | 服务端内部错误 | 5xx |
| `NETWORK_ERROR` | 其他网络故障（DNS、TLS 等） | 其余 `reqwest` 网络错误 |

```typescript
// src/features/chat/providers/errors.ts
const ERROR_MESSAGES: Record<LLMErrorCode, string> = {
  UNAUTHORIZED:      'API Key 无效或已过期，请在设置中重新填写',
  MODEL_NOT_FOUND:   '模型名不存在，请检查是否拼写正确',
  RATE_LIMITED:      '请求太频繁，请稍后再试',
  INVALID_BASE_URL:  'Base URL 无法连接，请检查地址是否正确',
  TIMEOUT:           '请求超时，请检查网络或稍后重试',
  SERVER_ERROR:      '服务端错误，请稍后重试',
  NETWORK_ERROR:     '网络连接失败，请检查你的网络和 Base URL',
};
```

---

## 关键设计决策与取舍记录

| 决策 | 选择 | 原因 |
|------|------|------|
| LLM HTTP 请求在哪里发 | Rust 层（reqwest） | 避免 CORS；跨平台行为一致；超时重试统一管理 |
| LLM SDK 选型 | 不用第三方 SDK，Rust 直接 fetch SSE | 前端只消费 Tauri event，无需 SDK 抽象；减少依赖 |
| API Key 存储 | 系统 keyring | 不写文件，不进 SQLite，不进 JSON，符合最小权限原则 |
| 句子切分 | `Intl.Segmenter` | 零依赖，浏览器原生 API，中英文均支持；不用 NLP 库避免大包体 |
| 状态管理 | Zustand | 轻量，无样板代码，与 TypeScript 配合好；项目规模不需要 Redux |
| 对话历史存储 | SQLite（tauri-plugin-sql） | 结构化查询，支持未来按文件筛选；比 JSON 文件更健壮 |
