//! The rule file format. It is the Betterleaks configuration, either as the original TOML or as
//! the compact JSON that `examples/vendor_rules.rs` makes from it.

use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Default, Deserialize, Serialize)]
pub struct Config {
    /// Applied to every finding after the rule's own filter. True discards the finding.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub filter: Option<String>,
    pub rules: Vec<RuleDef>,
}

#[derive(Clone, Debug, Default, Deserialize, Serialize)]
pub struct RuleDef {
    pub id: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub regex: String,
    /// Words that must appear in the text before the regex is even tried.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub keywords: Vec<String>,
    /// "high", "medium" or "low".
    #[serde(default)]
    pub confidence: String,
    /// When findings overlap, the one with the higher specificity wins.
    #[serde(default, skip_serializing_if = "is_zero")]
    pub specificity: i32,
    /// Which capture group holds the secret. Zero means the first group that matched anything.
    #[serde(default, rename = "valueGroup", skip_serializing_if = "is_zero_usize")]
    pub value_group: usize,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub filter: Option<String>,
    /// Helper rules that only feed other rules and are never reported by themselves.
    #[serde(
        default,
        rename = "skipReport",
        skip_serializing_if = "std::ops::Not::not"
    )]
    pub skip_report: bool,
    /// A pattern for the file path. Chat messages have none, so it is tried against "".
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub path: String,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub components: Vec<Component>,
}

#[derive(Clone, Debug, Default, Deserialize, Serialize)]
pub struct Component {
    #[serde(default)]
    pub optional: bool,
}

fn is_zero(n: &i32) -> bool {
    *n == 0
}
fn is_zero_usize(n: &usize) -> bool {
    *n == 0
}

impl Config {
    pub fn from_toml(text: &str) -> Result<Config, String> {
        toml::from_str(text).map_err(|e| e.to_string())
    }
    pub fn from_json(text: &str) -> Result<Config, String> {
        serde_json::from_str(text).map_err(|e| e.to_string())
    }
}
