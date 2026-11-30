//! Go regular expressions in Rust.
//!
//! Betterleaks rules are written for Go's `regexp`, where `\w`, `\d`, `\s` and `\b` only know
//! ASCII. Rust's `regex` makes them Unicode-aware by default, which both changes what they match
//! and makes the large rules (the generic API key and password ones) too big to compile. This
//! rewrites those escapes into their ASCII forms and leaves everything else alone.

use regex::{Regex, RegexBuilder};

/// Rewrite `\w \d \s \b` and their negations to match ASCII only, as Go does.
pub fn go_to_rust(pattern: &str) -> String {
    let mut out = String::with_capacity(pattern.len() + 16);
    let mut chars = pattern.chars();
    let mut depth = 0usize; // how many bracket expressions are open
    let mut class_start = false; // just after `[` or `[^`, where a `]` is an ordinary character
    while let Some(c) = chars.next() {
        let was_start = std::mem::take(&mut class_start);
        match c {
            '\\' => {
                let Some(next) = chars.next() else {
                    out.push('\\');
                    break;
                };
                let inside = depth > 0;
                let rewritten = match (next, inside) {
                    ('w', false) => "[[:word:]]",
                    ('w', true) => "[:word:]",
                    ('d', false) => "[0-9]",
                    ('d', true) => "0-9",
                    ('s', false) => "[\\t\\n\\f\\r ]",
                    ('s', true) => "\\t\\n\\f\\r ",
                    ('W', false) => "[^[:word:]]",
                    ('W', true) => "[:^word:]",
                    ('D', false) => "[^0-9]",
                    ('D', true) => "[:^digit:]",
                    ('S', false) => "[^\\t\\n\\f\\r ]",
                    ('S', true) => "[:^space:]",
                    ('b', false) => "(?-u:\\b)",
                    ('B', false) => "(?-u:\\B)",
                    _ => "",
                };
                if rewritten.is_empty() {
                    out.push('\\');
                    out.push(next);
                } else {
                    out.push_str(rewritten);
                }
            }
            '[' => {
                // `[:` inside a bracket expression starts a POSIX class, not a new expression.
                let posix = depth > 0 && chars.clone().next() == Some(':');
                depth += 1;
                out.push('[');
                if !posix && chars.clone().next() == Some('^') {
                    chars.next();
                    out.push('^');
                }
                class_start = !posix;
            }
            ']' if depth > 0 && !was_start => {
                depth -= 1;
                out.push(']');
            }
            other => out.push(other),
        }
    }
    out
}

/// Compile a Go-style pattern. `None` when the engine cannot handle it.
pub fn compile(pattern: &str) -> Option<Regex> {
    RegexBuilder::new(&go_to_rust(pattern))
        .size_limit(32 << 20)
        .build()
        .ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn escapes_become_ascii() {
        assert_eq!(
            go_to_rust(r"\bA\w+\d\s"),
            r"(?-u:\b)A[[:word:]]+[0-9][\t\n\f\r ]"
        );
        assert_eq!(go_to_rust(r"[\w.-]{2}"), r"[[:word:].-]{2}");
        assert_eq!(go_to_rust(r#"[^\s'"]"#), r#"[^\t\n\f\r '"]"#);
    }

    #[test]
    fn leaves_other_escapes_and_posix_classes_alone() {
        assert_eq!(go_to_rust(r"\.\x60[[:alpha:]]\\w"), r"\.\x60[[:alpha:]]\\w");
        assert_eq!(go_to_rust(r"[]a]\w"), r"[]a][[:word:]]");
    }

    #[test]
    fn matches_like_go() {
        let re = compile(r"\bkey\w*").unwrap();
        assert!(
            re.find("a keyé").is_some_and(|m| m.as_str() == "key"),
            "é is not a word character in Go"
        );
        assert!(!compile(r"\bkey").unwrap().is_match("monkey"));
    }
}
