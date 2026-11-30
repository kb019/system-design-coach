//! How much of Betterleaks the engine runs: `cargo run --example stats`.

use leakcat_engine::{config::Config, scanner::Scanner};

fn main() {
    let scanner = Scanner::new(Config::from_json(include_str!("../rules/rules.json")).unwrap());
    let skipped = scanner.skipped_rules();
    println!("{} rules run", scanner.active_rules());
    println!("{} rules skipped", skipped.len());
    for (id, why) in &skipped {
        println!("  {id}: {why}");
    }
    println!("{} warnings", scanner.warnings().len());
}
