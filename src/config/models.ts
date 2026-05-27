/**
 * Example model names shown as placeholder text in the settings form.
 * This is UI-only: it does NOT restrict which models the user can enter.
 */
export const MODEL_NAME_EXAMPLES = [
  'gpt-4o',
  'gpt-4o-mini',
  'deepseek-chat',
  'moonshot-v1-8k',
  'qwen-plus',
  'claude-3-5-sonnet-20241022',
] as const;

/** Default max tokens allocated for the completion portion of each request. */
export const DEFAULT_MAX_COMPLETION_TOKENS = 1_024;
