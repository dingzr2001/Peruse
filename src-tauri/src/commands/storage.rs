use keyring::Entry;

/// Keyring service identifier — must stay stable across app versions.
const SERVICE: &str = "app.peruse.reader";
const API_KEY_ACCOUNT: &str = "llm_api_key";

/// Retrieves the LLM API key from the system keyring.
/// Returns `None` when no key has been stored yet.
#[tauri::command]
pub async fn get_api_key() -> Result<Option<String>, String> {
    let entry = Entry::new(SERVICE, API_KEY_ACCOUNT).map_err(|e| e.to_string())?;
    match entry.get_password() {
        Ok(key) => Ok(Some(key)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

/// Stores the LLM API key in the system keyring.
/// The key never touches the filesystem or any config file.
#[tauri::command]
pub async fn set_api_key(key: String) -> Result<(), String> {
    let entry = Entry::new(SERVICE, API_KEY_ACCOUNT).map_err(|e| e.to_string())?;
    entry.set_password(&key).map_err(|e| e.to_string())
}
