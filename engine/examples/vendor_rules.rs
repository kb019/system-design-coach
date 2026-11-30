//! Trim the upstream Betterleaks config down to what the engine uses.
//!
//!   cargo run --example vendor_rules
//!
//! Reads `rules/upstream/betterleaks.toml` and writes `rules/rules.json`. The upstream file also
//! holds network validation, analysis and revocation programs, which an extension must never run
//! and which make up most of its size.

use leakcat_engine::config::Config;
use std::fs;

fn main() {
    let upstream =
        fs::read_to_string("rules/upstream/betterleaks.toml").expect("read the upstream rules");
    let config = Config::from_toml(&upstream).expect("parse the upstream rules");
    let json = serde_json::to_string(&config).expect("write json");
    fs::write("rules/rules.json", &json).expect("write rules/rules.json");
    println!("{} rules, {} bytes", config.rules.len(), json.len());
}
