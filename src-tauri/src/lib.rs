mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            commands::fs::open_pdf,
            commands::storage::get_api_key,
            commands::storage::set_api_key,
            commands::llm::stream_chat_completion,
            commands::llm::cancel_stream,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Peruse");
}
