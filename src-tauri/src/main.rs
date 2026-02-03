#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}!", name)
}

mod commands {
    include!("commands.rs");
}

use commands::{
    get_projects, get_todos, save_projects, save_todos, window_close, window_minimize,
    window_start_drag, window_toggle_maximize,
};

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            get_todos,
            save_todos,
            get_projects,
            save_projects,
            window_minimize,
            window_toggle_maximize,
            window_close,
            window_start_drag,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
