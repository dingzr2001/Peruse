# Claude Code Prompt: 开源 PDF 阅读器项目

## 项目概述

我要创建一个开源的桌面 PDF 阅读器，名字暂定 `FocusReader`（你可以建议更好的名字）。它的差异化定位是 **"为阅读障碍 / 注意力缺陷人群和深度阅读者设计的 PDF 阅读器"**。

核心功能（MVP 范围）：

1. **基础 PDF 阅读**：打开、翻页、缩放、文本选择、复制纯文本。
2. **主题装饰**：用户可以选择不同主题（如"森林"、"宇宙"、"咖啡馆"、"极简"等），主题会改变 PDF 周围的装饰元素（边框、背景纹理、配色），但不影响 PDF 内容本身的渲染。
3. **阅读辅助光标（Sentence Focus）**：以句子为单位的聚焦工具，帮助阅读障碍 / 注意力缺陷人群锁定当前阅读位置。
   - **视觉效果**：当前正在读的句子字符颜色加深、字重加粗（或提高对比度）；非当前句子降低对比度（如灰化）形成"前景—背景"分离。在句子的开始和结束位置各显示一个轻量光标标识（如小三角、竖线或括号样的标记），明确标出句子边界。
   - **交互**：方向键在句子之间切换（上/左 = 上一句，下/右 = 下一句），翻页时自动定位到下一页第一句。可一键开关此模式。
   - **句子切分**：用 `Intl.Segmenter` 的 sentence 粒度做切分（原生 API，零依赖，中英文均支持）。需要处理跨行句子（一个句子的视觉表现是多个 bounding box）。
   - **降级处理**：扫描版 PDF（无文本层）此模式不可用，UI 上给出明确提示，不要静默失败。
4. **AI 对话辅助**：侧边栏对话面板。用户选中 PDF 中的文本后，可以一键发起"解释这段"、"翻译"、"总结"等操作；也可以自由提问。对话上下文要包含选中的文本和所在页的上下文。
   - **BYOK 配置**：用户在设置页填写一组配置：Base URL、API Key、模型名。**只支持单个 endpoint**，不做多配置切换。**不内置任何预设 Base URL**，完全由用户自己填——保持产品轻量和中立，不偏向任何服务商。
   - **连通性测试**：配置表单提供"测试连接"按钮，发送一个最小请求验证 endpoint+key+model 三者匹配，给出明确的成功/失败反馈。
   - **错误处理本地化**：401/403/404/429/网络错误等都要转换成可读的中文提示（如"API Key 无效或已过期"、"模型名不存在，请检查是否拼写正确"），不要直接抛 HTTP 状态码给用户。
   - **API Key 安全**：key 必须通过 stronghold/keyring 加密存储，**绝不能**和其他配置一起明文写到 JSON。
5. **对话历史**：每个 PDF 文件关联自己的对话历史，本地持久化。

**MVP 不做**：公式识别（LaTeX 转换）、PDF 编辑、注释、云同步、整本书 RAG。

---

## 技术栈（已定）

- **框架**：Tauri 2.x + React 18 + TypeScript（严格模式）
- **PDF 渲染**：PDF.js（通过 `react-pdf` 或直接封装）
- **UI**：Tailwind CSS + shadcn/ui（组件按需引入，不要把整个库塞进来）
- **状态管理**：Zustand（轻量，适合这个规模）
- **本地存储**：SQLite（通过 `tauri-plugin-sql`）存对话历史；用户设置用 Tauri 的 `Store` 插件
- **API Key 安全存储**：`tauri-plugin-stronghold` 或系统 keyring
- **LLM 调用**：BYOK（Bring Your Own Key）模式——用户自己填写 endpoint URL 和 API key，应用不内置任何默认 key、不代理任何流量。封装统一的 Provider 接口，**MVP 阶段只实现 OpenAI 兼容接口**（覆盖面 90%+：OpenAI 官方、Anthropic 兼容层、DeepSeek、Moonshot、智谱、Ollama、LM Studio、绝大多数代理服务）。底层用什么实现你判断——成熟的 SDK（如 Vercel AI SDK）、各家官方 SDK、或直接 `fetch` + `ReadableStream` 都可以，按"哪种更易维护、依赖更稳定"来选，在 commit message 里说明理由即可。
- **请求转发走 Rust 层**：浏览器环境直接调 LLM API 容易撞 CORS，且 Tauri WebView 在不同平台行为不一致。所有 LLM HTTP 请求通过 Tauri command 转发到 Rust 层执行，前端只负责构造请求体和处理响应流。这同时也方便统一做超时、重试、错误规范化。
- **Token 计数**：`gpt-tokenizer` 或类似轻量方案
- **测试**：Vitest（单元测试）+ Playwright（端到端，第二阶段再加）
- **代码质量**：ESLint + Prettier + TypeScript strict + Husky pre-commit

如果你认为某个选择不合适，**先告诉我并解释原因，等我确认后再改**，不要自己换。

---

## 代码质量要求（重点）

这是开源项目，会被其他人阅读、贡献、二次开发，**代码质量优先于开发速度**。请严格遵守：

### 通用原则

- **可读性 > 简洁性**：宁可多写两行清晰的代码，也不要写一行需要注释才能看懂的"聪明"代码。
- **模块边界清晰**：每个文件只做一件事，单一职责。文件超过 200 行就要思考是否该拆分。
- **不写死任何配置**：超时时间、token 预算、默认模型名等都放到 `src/config/` 下集中管理。
- **依赖选择讲判断**：引入新依赖时考虑这几点——是否成熟稳定、维护是否活跃、包体积是否合理、是否真的比手写更易维护。判断后觉得值得就引入，在 commit message 里写一句理由即可。**反过来也一样**：不要为了"少一个依赖"而手写 50 行容易出错的代码去替代一个成熟的库。
- **错误处理显式化**：不要 `try/catch` 然后吞掉错误。要么向上抛，要么记录日志并给用户可见的反馈。

### TypeScript 规范

- `tsconfig.json` 开 `strict`、`noUncheckedIndexedAccess`、`exactOptionalPropertyTypes`。
- **禁止使用 `any`**。无法避免时用 `unknown` 并显式收窄。
- 公共导出的函数和类型必须有 TSDoc 注释，说明用途、参数、返回值、可能抛出的错误。
- 用 `type` 而不是 `interface`，除非需要声明合并。
- 业务领域类型（`Conversation`、`Message`、`Theme` 等）集中放在 `src/types/` 下，不要在多处重复定义。

### React 规范

- 组件文件使用 PascalCase，hooks 文件使用 camelCase 且以 `use` 开头。
- **业务逻辑不写在组件里**。组件只负责渲染和事件转发，逻辑放到 custom hooks 或 service 层。
- 不要在组件内直接调用 `fetch` 或 `invoke`。所有外部交互都封装成 service。
- Props 用 type 定义并导出，方便复用。
- 避免 `useEffect` 滥用——能用派生状态或事件处理器解决的不要用 effect。

### 命名

- 函数用动词开头：`buildContext`、`countTokens`、`saveConversation`。
- 布尔值用 `is/has/should/can` 开头。
- 文件和导出名保持一致：`src/features/chat/providers/openai.ts` 导出 `OpenAIProvider`。
- 缩写要么全大写要么全小写，但同一个项目里风格统一：选 `LLMProvider` 或 `LlmProvider`，确定一种就别混。**这个项目用 `LLMProvider` 风格**。

### 注释

- 写"为什么"，不写"是什么"。代码本身已经说明了"是什么"。
- 复杂的业务规则、非显然的取舍、外部 API 的怪异行为——这些必须注释。
- TODO 注释要带 issue 号或日期：`// TODO(#42): 切换到流式分页`。

---

## 架构与目录结构

请严格按以下结构组织代码。新增功能时优先在已有结构下扩展，不要随意新建顶层目录。

```
src/
  app/                      # 应用级配置：路由、全局 Provider、主题入口
    App.tsx
    providers.tsx           # 全局 Provider 组合（QueryClient、Theme 等）
  
  features/                 # 按功能切分，每个 feature 自包含
    pdf-viewer/             # PDF 渲染与交互
      components/
      hooks/
      services/
      types.ts
      index.ts              # feature 对外的 barrel export
    
    sentence-focus/         # 句子级阅读聚焦
      components/           # 句子高亮覆盖层、起止光标标识
      hooks/                # 键盘交互、当前句子状态
      services/             # 句子切分、textItem 到句子的映射
      types.ts
      index.ts
    
    themes/                 # 主题装饰系统
      components/
      themes/               # 每个主题一个文件：forest.ts / cosmos.ts ...
      types.ts
      index.ts
    
    chat/                   # AI 对话
      components/           # ChatPanel、MessageList、MessageInput、SettingsForm 等
      hooks/                # useChat、useConversations
      providers/            # LLM provider 实现：openai-compatible.ts（MVP 只此一个）
      config/               # 用户配置（Base URL/Key/Model）的读写、连通性测试
      prompts/              # 提示词模板：explain.ts / summarize.ts / translate.ts
      context/              # 上下文组装：builder.ts / tokenizer.ts
      storage/              # 对话持久化:conversations.ts
      types.ts
      index.ts
  
  shared/                   # 跨 feature 复用的东西
    components/             # 通用 UI 组件（Button、Dialog 等 shadcn 包装）
    hooks/                  # 通用 hooks（useDebounce 等）
    utils/                  # 纯函数工具
    lib/                    # 第三方库的薄封装
  
  config/                   # 集中配置
    constants.ts            # 默认值、超时、限制
    models.ts               # 支持的模型列表与默认参数
  
  types/                    # 全局共享的领域类型
    pdf.ts
    chat.ts
    theme.ts
  
  store/                    # Zustand stores
    pdfStore.ts
    chatStore.ts
    settingsStore.ts

src-tauri/                  # Rust 后端
  src/
    main.rs
    commands/               # Tauri command handlers
      mod.rs
      storage.rs            # 安全存储相关
      fs.rs                 # 文件系统操作
    lib.rs
```

### 关键架构约束

1. **Feature 之间不直接 import 对方的内部文件**。只能通过对方的 `index.ts` barrel 导出。这样将来可以独立重构每个 feature。
2. **`shared/` 不能 import `features/`**。依赖方向永远是 features → shared → config/types。
3. **LLM Provider 必须实现统一接口**。新增一家模型 = 新增一个文件 + 注册一行，不动其他代码。接口大致长这样：

   ```typescript
   export type LLMProvider = {
     readonly id: string;
     readonly name: string;
     chat(messages: Message[], options: ChatOptions): AsyncIterable<ChatChunk>;
   };
   ```

4. **上下文组装必须是纯函数**。`buildContext(input) => ContextPayload`，不直接读 store、不发请求，便于单测。
5. **Rust 层职责最小化**：只做前端做不了的事（文件系统、安全存储、未来的本地模型 sidecar）。所有业务逻辑都在前端。

---

## 我希望你怎么工作

### 启动阶段

请按以下顺序进行，**每完成一步停下来等我确认再进行下一步**：

1. **第一步**：基于上述需求，给我一份 `README.md` 草稿（包含项目定位、功能列表、技术栈、贡献指南骨架）和一份 `ARCHITECTURE.md`（阐述上面的架构约束和数据流）。先讨论清楚，再写代码。
2. **第二步**：初始化项目骨架——`package.json`、`tsconfig.json`、`tailwind.config.ts`、ESLint/Prettier 配置、目录结构（空文件夹用 `.gitkeep`）、Tauri 配置。**只搭骨架，不写功能代码**。
3. **第三步**：实现 PDF Viewer feature 的最小可用版本（打开、翻页、缩放、选择文本）。
4. **第四步**：实现 Theme 系统（先做 2 个主题：极简、森林）。
5. **第五步**：实现 Sentence Focus（先把"PDF 文本层 → 句子切分 → 高亮当前句子 → 键盘切换"这条主路跑通，再加起止光标标识和翻页衔接）。
6. **第六步**：实现 Chat feature。先做配置层（Endpoint 管理 UI、加密存储、连通性测试），再做对话层（"选中文本 → 解释"流程跑通），最后加历史持久化。

### 编码时

- **写代码前先说设计**：复杂模块（Provider 抽象、上下文组装、Sentence Focus 的句子映射数据结构）先用文字描述设计，等我确认。
- **小步提交**：每个有意义的变更对应一个清晰的 commit message，遵循 Conventional Commits（`feat:`、`fix:`、`refactor:`、`docs:`、`test:`、`chore:`）。
- **写完就测**：核心纯函数（context builder、tokenizer、prompt 模板渲染）必须有 Vitest 单测。UI 组件 MVP 阶段可以不测，但要保证手动可验证。
- **遇到取舍要问我**：如果有两种合理的实现方式，列出来让我选，不要自己拍板。
- **不要过度设计**：不要为还没有的需求预留接口。YAGNI 原则。但已经在需求里的功能（多 Provider）该抽象就抽象。

### 沟通

- 用中文交流。
- 报告进度时简明扼要：做了什么、为什么这么做、有哪些待确认的点。
- 不确定的地方明确说"不确定"，不要猜。

---

## 第一个任务

请阅读以上全部内容，然后：

1. 提出你对需求或技术选型的**疑问或建议**（如果有）。
2. 给我一份建议的项目名（`FocusReader` 之外的备选）。
3. 输出 `README.md` 和 `ARCHITECTURE.md` 的草稿。

**不要直接开始写代码**。等我确认上述三项后再进入第二步。