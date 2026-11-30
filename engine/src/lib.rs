//! A secret scanner for the browser. It reads Betterleaks rules and finds credentials in text, so
//! a chat box can be checked before a message is sent.
//!
//! The same code runs natively (for tests) and as WebAssembly (in the extension).

pub mod config;
pub mod expr;
pub mod scanner;
pub mod syntax;

use wasm_bindgen::prelude::*;

/// The Betterleaks rules, trimmed to what the engine uses. Made by `examples/vendor_rules.rs`.
const BUNDLED_RULES: &str = include_str!("../rules/rules.json");

/// What JavaScript holds on to: a loaded rule set that can scan any number of messages.
#[wasm_bindgen]
pub struct Engine {
    scanner: scanner::Scanner,
}

#[wasm_bindgen]
impl Engine {
    /// The bundled rules, or a rule file of your own (Betterleaks TOML) when `toml` is given.
    #[wasm_bindgen(constructor)]
    pub fn new(toml: Option<String>) -> Result<Engine, JsError> {
        let config = match toml {
            Some(text) => config::Config::from_toml(&text),
            None => config::Config::from_json(BUNDLED_RULES),
        }
        .map_err(|e| JsError::new(&format!("could not read the rules: {e}")))?;
        Ok(Engine {
            scanner: scanner::Scanner::new(config),
        })
    }

    /// Scan a message. Returns JSON: a list of `{rule, description, confidence, start, end, line,
    /// preview, length}`. The secret itself never leaves the engine, only where it is.
    pub fn scan(&self, text: &str) -> String {
        serde_json::to_string(&self.scanner.scan(text)).unwrap_or_else(|_| "[]".into())
    }

    /// How many rules are loaded and able to run.
    #[wasm_bindgen(js_name = ruleCount)]
    pub fn rule_count(&self) -> usize {
        self.scanner.active_rules()
    }

    /// Rules that were left out and why, as JSON.
    pub fn skipped(&self) -> String {
        serde_json::to_string(&self.scanner.skipped_rules()).unwrap_or_else(|_| "[]".into())
    }

    /// Problems found while loading, as JSON.
    pub fn warnings(&self) -> String {
        serde_json::to_string(self.scanner.warnings()).unwrap_or_else(|_| "[]".into())
    }
}
