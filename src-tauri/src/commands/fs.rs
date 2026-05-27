use tauri::AppHandle;

/// Validates that `path` points to a readable file and returns its canonical form.
/// Called by the frontend after the user picks a file via the OS dialog.
#[tauri::command]
pub async fn open_pdf(_app: AppHandle, path: String) -> Result<String, String> {
    // TODO(#1): add MIME / magic-bytes check to confirm it is actually a PDF
    let canonical = std::fs::canonicalize(&path)
        .map_err(|e| format!("Cannot open file: {e}"))?;
    Ok(canonical.to_string_lossy().into_owned())
}
