/**
 * Public API for the chat feature.
 * Only symbols exported here may be imported by other features or the app layer.
 */
export type {
  Message,
  MessageRole,
  Conversation,
  ChatChunk,
  ChatOptions,
  LLMConfig,
  LLMError,
  LLMErrorCode,
  LLMProvider,
} from './types';
