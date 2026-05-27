use tauri::AppHandle;

// TODO(#2): implement streaming with reqwest + SSE.
// Design sketch:
//   1. Receive request_id + OpenAI-compatible request body.
//   2. POST to base_url/chat/completions with stream=true.
//   3. Parse text/event-stream lines; emit chat:chunk / chat:done / chat:error events.
//   4. Store a CancellationToken per request_id in app state so cancel_stream can abort.

/// Starts a streaming chat completion request.
///
/// Emits Tauri events on the window:
/// - `chat:chunk`  — `{ request_id, text }` for each delta
/// - `chat:done`   — `{ request_id }` when the stream ends normally
/// - `chat:error`  — `{ request_id, code, message }` on failure
#[tauri::command]
pub async fn stream_chat_completion(
    _app: AppHandle,
    _request_id: String,
    _base_url: String,
    _model: String,
    _messages: serde_json::Value,
    _max_tokens: Option<u32>,
) -> Result<(), String> {
    Err("not yet implemented".to_string())
}

/// Cancels any active streaming request with the given `request_id`.
/// Safe to call even when no stream is active.
#[tauri::command]
pub async fn cancel_stream(_app: AppHandle, _request_id: String) -> Result<(), String> {
    Ok(())
}
