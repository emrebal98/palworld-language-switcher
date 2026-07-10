use anyhow::{Context, Result};
use std::fs;
use std::path::PathBuf;
use tauri::command;

fn get_engine_ini_path() -> Result<PathBuf> {
    let local_app_data =
        std::env::var("LOCALAPPDATA").context("Failed to get LOCALAPPDATA environment variable")?;

    let mut path = PathBuf::from(local_app_data);
    path.push("Pal");
    path.push("Saved");
    path.push("Config");
    path.push("WinGDK");
    path.push("Engine.ini");

    Ok(path)
}

fn ensure_directories_exist(path: &PathBuf) -> Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .context(format!("Failed to create directory: {}", parent.display()))?;
    }
    Ok(())
}

fn create_default_engine_ini(path: &PathBuf) -> Result<()> {
    let content = "[Internationalization]\nNativeCulture=en\nCulture=en\n";
    fs::write(path, content).context(format!(
        "Failed to create Engine.ini at: {}",
        path.display()
    ))?;
    Ok(())
}

fn parse_culture_from_content(content: &str) -> Option<String> {
    let mut in_internationalization = false;

    for line in content.lines() {
        let trimmed = line.trim();

        if trimmed.starts_with('[') && trimmed.ends_with(']') {
            in_internationalization = trimmed == "[Internationalization]";
            continue;
        }

        if in_internationalization {
            if let Some(value) = trimmed.strip_prefix("Culture=") {
                return Some(value.trim().to_string());
            }
        }
    }

    None
}

fn update_culture_in_content(content: &str, new_language: &str) -> String {
    let mut lines: Vec<String> = content.lines().map(|l| l.to_string()).collect();
    let mut in_internationalization = false;
    let mut culture_found = false;
    let mut section_found = false;

    for (i, line) in lines.iter().enumerate() {
        let trimmed = line.trim();

        if trimmed.starts_with('[') && trimmed.ends_with(']') {
            in_internationalization = trimmed == "[Internationalization]";
            if in_internationalization {
                section_found = true;
            }
            continue;
        }

        if in_internationalization {
            if trimmed.starts_with("Culture=") {
                lines[i] = format!("Culture={}", new_language);
                culture_found = true;
                break;
            }
        }
    }

    if !culture_found && section_found {
        let mut insert_index = None;
        let mut in_section = false;

        for (i, line) in lines.iter().enumerate() {
            let trimmed = line.trim();

            if trimmed.starts_with('[') && trimmed.ends_with(']') {
                if trimmed == "[Internationalization]" {
                    in_section = true;
                    continue;
                } else if in_section {
                    insert_index = Some(i);
                    break;
                }
            } else if in_section && insert_index.is_none() {
                insert_index = Some(i + 1);
            }
        }

        if let Some(index) = insert_index {
            lines.insert(index, format!("Culture={}", new_language));
        } else {
            lines.push(format!("Culture={}", new_language));
        }
    }

    if !section_found {
        if let Some(last) = lines.last() {
            if !last.is_empty() {
                lines.push(String::new());
            }
        }
        lines.push("[Internationalization]".to_string());
        lines.push(format!("Culture={}", new_language));
    }

    lines.join("\n")
}

#[command]
pub fn get_current_language() -> Result<String, String> {
    let path = get_engine_ini_path().map_err(|e| e.to_string())?;

    ensure_directories_exist(&path).map_err(|e| e.to_string())?;

    if !path.exists() {
        create_default_engine_ini(&path).map_err(|e| e.to_string())?;
        return Ok("en".to_string());
    }

    let content =
        fs::read_to_string(&path).map_err(|e| format!("Failed to read Engine.ini: {}", e))?;

    match parse_culture_from_content(&content) {
        Some(culture) => Ok(culture),
        None => {
            let updated = update_culture_in_content(&content, "en");
            fs::write(&path, updated).map_err(|e| format!("Failed to update Engine.ini: {}", e))?;
            Ok("en".to_string())
        }
    }
}

#[command]
pub fn set_language(language: String) -> Result<String, String> {
    let path = get_engine_ini_path().map_err(|e| e.to_string())?;

    ensure_directories_exist(&path).map_err(|e| e.to_string())?;

    let content = if path.exists() {
        fs::read_to_string(&path).map_err(|e| format!("Failed to read Engine.ini: {}", e))?
    } else {
        String::new()
    };

    let updated = update_culture_in_content(&content, &language);

    fs::write(&path, updated).map_err(|e| format!("Failed to write Engine.ini: {}", e))?;

    Ok(format!("Language successfully changed to: {}", language))
}
