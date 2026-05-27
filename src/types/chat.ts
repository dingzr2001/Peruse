export type MessageRole = 'user' | 'assistant';

export type Message = {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  /** Populated only for user messages triggered by text selection. */
  selectedText?: string;
  /** Page number where selectedText was found. */
  pageNumber?: number;
  createdAt: number;
};

export type Conversation = {
  id: string;
  /** Absolute path to the associated PDF file. */
  pdfPath: string;
  /** Display title — defaults to the PDF filename. */
  title: string;
  createdAt: number;
  /** Timestamp of the most recent message; used for sorting. */
  updatedAt: number;
};

export type ChatChunk = {
  requestId: string;
  text: string;
};

export type LLMErrorCode =
  | 'UNAUTHORIZED'
  | 'MODEL_NOT_FOUND'
  | 'RATE_LIMITED'
  | 'INVALID_BASE_URL'
  | 'TIMEOUT'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR';

export type LLMError = {
  code: LLMErrorCode;
  message: string;
};

export type ChatOptions = {
  requestId: string;
  maxTokens?: number;
};

/**
 * Contract that every LLM provider must implement.
 * Adding a new provider = adding a new file that satisfies this type.
 */
export type LLMProvider = {
  readonly id: string;
  readonly name: string;
  /**
   * Initiates a streaming chat completion.
   * Each yielded `ChatChunk` carries a delta text fragment.
   * @throws {LLMError} on API error or network failure
   */
  chat(messages: Message[], options: ChatOptions): AsyncIterable<ChatChunk>;
};

/**
 * User-provided API configuration stored in the app settings store.
 * The API key itself lives in the system keyring — never here.
 */
export type LLMConfig = {
  baseUrl: string;
  modelName: string;
};
