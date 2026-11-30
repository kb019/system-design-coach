//! Finding secrets in a piece of text.
//!
//! A scan goes: a fast keyword pass picks the rules worth trying, each chosen rule's regular
//! expression finds candidates, the rule's and the global filter throw out the ones that look
//! like placeholders, and the survivors are de-duplicated so one secret is reported once.

use crate::config::{Config, RuleDef};
use crate::expr::{Context, Evaluator, Program, Value};
use aho_corasick::{AhoCorasick, MatchKind};
use regex::Regex;
use serde::Serialize;
use std::cell::OnceCell;
use std::collections::{HashMap, HashSet};

struct Rule {
    def: RuleDef,
    filter: Option<Program>,
    regex: OnceCell<Option<Regex>>,
    /// Why this rule cannot run, if it cannot.
    unsupported: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
pub struct Finding {
    pub rule: String,
    pub description: String,
    pub confidence: String,
    /// Where the secret sits in the text, counted in UTF-16 units like JavaScript strings.
    pub start: usize,
    pub end: usize,
    pub line: usize,
    /// The first few characters, never the whole secret.
    pub preview: String,
    pub length: usize,
    #[serde(skip)]
    specificity: i32,
}

pub struct Scanner {
    rules: Vec<Rule>,
    global_filter: Option<Program>,
    keywords: Option<AhoCorasick>,
    /// For each keyword, the rules it switches on.
    keyword_rules: Vec<Vec<usize>>,
    /// Rules without keywords, which are always tried.
    always: Vec<usize>,
    evaluator: Evaluator,
    warnings: Vec<String>,
}

fn rank(confidence: &str) -> u8 {
    match confidence {
        "high" => 2,
        "medium" => 1,
        _ => 0,
    }
}

impl Scanner {
    pub fn new(config: Config) -> Scanner {
        let mut warnings = Vec::new();
        let global_filter = config
            .filter
            .as_deref()
            .and_then(|src| match Program::parse(src) {
                Ok(p) => Some(p),
                Err(e) => {
                    warnings.push(format!("global filter: {e}"));
                    None
                }
            });

        let mut rules = Vec::with_capacity(config.rules.len());
        for def in config.rules {
            let mut unsupported = None;
            if def.regex.is_empty() {
                unsupported = Some("no regular expression".to_string());
            } else if def.skip_report {
                unsupported = Some("helper rule".to_string());
            } else if def.components.iter().any(|c| !c.optional) {
                unsupported = Some("needs several matches together".to_string());
            }
            let filter = match def.filter.as_deref().map(Program::parse) {
                Some(Ok(p)) => Some(p),
                Some(Err(e)) => {
                    warnings.push(format!("{}: filter not understood ({e})", def.id));
                    None
                }
                None => None,
            };
            rules.push(Rule {
                def,
                filter,
                regex: OnceCell::new(),
                unsupported,
            });
        }

        let mut by_keyword: HashMap<String, Vec<usize>> = HashMap::new();
        let mut always = Vec::new();
        for (i, rule) in rules.iter().enumerate() {
            if rule.unsupported.is_some() {
                continue;
            }
            if rule.def.keywords.is_empty() {
                always.push(i);
            }
            for k in &rule.def.keywords {
                by_keyword.entry(k.to_lowercase()).or_default().push(i);
            }
        }
        let (words, keyword_rules): (Vec<String>, Vec<Vec<usize>>) = by_keyword.into_iter().unzip();
        let keywords = if words.is_empty() {
            None
        } else {
            AhoCorasick::builder()
                .match_kind(MatchKind::Standard)
                .build(&words)
                .ok()
        };

        Scanner {
            rules,
            global_filter,
            keywords,
            keyword_rules,
            always,
            evaluator: Evaluator::default(),
            warnings,
        }
    }

    /// Things that did not load cleanly, for the person maintaining the rules.
    pub fn warnings(&self) -> &[String] {
        &self.warnings
    }

    /// Rules that are loaded and can run.
    pub fn active_rules(&self) -> usize {
        self.rules
            .iter()
            .filter(|r| r.unsupported.is_none())
            .count()
    }

    /// Ids of rules that are skipped, with the reason.
    pub fn skipped_rules(&self) -> Vec<(String, String)> {
        self.rules
            .iter()
            .filter_map(|r| {
                r.unsupported
                    .as_ref()
                    .map(|why| (r.def.id.clone(), why.clone()))
            })
            .collect()
    }

    /// Compile every regular expression now and say which ones the engine cannot handle.
    pub fn compile_failures(&self) -> Vec<String> {
        self.rules
            .iter()
            .filter(|r| r.unsupported.is_none())
            .filter(|r| self.regex_of(r).is_none())
            .map(|r| r.def.id.clone())
            .collect()
    }

    fn regex_of<'a>(&self, rule: &'a Rule) -> &'a Option<Regex> {
        rule.regex
            .get_or_init(|| crate::syntax::compile(&rule.def.regex))
    }

    pub fn scan(&self, text: &str) -> Vec<Finding> {
        let mut chosen: HashSet<usize> = self.always.iter().copied().collect();
        if let Some(ac) = &self.keywords {
            let lowered = text.to_lowercase();
            for m in ac.find_overlapping_iter(&lowered) {
                chosen.extend(self.keyword_rules[m.pattern().as_usize()].iter().copied());
            }
        }
        let mut order: Vec<usize> = chosen.into_iter().collect();
        order.sort_unstable();

        let attributes: HashMap<String, Value> =
            HashMap::from([("path".to_string(), Value::Str(String::new()))]);
        let mut found = Vec::new();
        for i in order {
            let rule = &self.rules[i];
            if !rule.def.path.is_empty()
                && !crate::syntax::compile(&rule.def.path).is_some_and(|re| re.is_match(""))
            {
                continue;
            }
            let Some(re) = self.regex_of(rule) else {
                continue;
            };
            for caps in re.captures_iter(text) {
                let whole = caps.get(0).expect("group 0 always matches");
                let secret = if rule.def.value_group > 0 {
                    caps.get(rule.def.value_group)
                } else {
                    (1..caps.len())
                        .filter_map(|g| caps.get(g))
                        .find(|m| !m.as_str().is_empty())
                }
                .unwrap_or(whole);
                if secret.as_str().is_empty() {
                    continue;
                }
                let mut confidence = rule.def.confidence.clone();
                if self.discarded(rule, text, &whole, &secret, &attributes, &mut confidence) {
                    continue;
                }
                found.push(Finding {
                    rule: rule.def.id.clone(),
                    description: rule.def.description.clone(),
                    confidence,
                    start: utf16_index(text, secret.start()),
                    end: utf16_index(text, secret.end()),
                    line: text[..secret.start()].matches('\n').count() + 1,
                    preview: preview(secret.as_str()),
                    length: secret.as_str().chars().count(),
                    specificity: rule.def.specificity,
                });
            }
        }
        keep_most_specific(found)
    }

    fn discarded(
        &self,
        rule: &Rule,
        text: &str,
        whole: &regex::Match,
        secret: &regex::Match,
        attributes: &HashMap<String, Value>,
        confidence: &mut String,
    ) -> bool {
        let line_start = text[..whole.start()].rfind('\n').map_or(0, |n| n + 1);
        let line_end = text[whole.end()..]
            .find('\n')
            .map_or(text.len(), |n| whole.end() + n);
        let num = |n: usize| Value::Num(n as f64);
        let finding = HashMap::from([
            (
                "secret".to_string(),
                Value::Str(secret.as_str().to_string()),
            ),
            ("match".to_string(), Value::Str(whole.as_str().to_string())),
            (
                "line".to_string(),
                Value::Str(text[line_start..line_end].to_string()),
            ),
            ("fragment_raw".to_string(), Value::Str(text.to_string())),
            ("match_start_idx".to_string(), num(whole.start())),
            ("match_end_idx".to_string(), num(whole.end())),
            ("match_line_start_idx".to_string(), num(line_start)),
            ("match_line_end_idx".to_string(), num(line_end)),
        ]);
        let mut ctx = Context {
            finding: &finding,
            attributes,
            confidence: None,
        };
        let mut discard = false;
        for program in [rule.filter.as_ref(), self.global_filter.as_ref()]
            .into_iter()
            .flatten()
        {
            if self.evaluator.discards(program, &mut ctx) {
                discard = true;
                break;
            }
        }
        if let Some(level) = ctx.confidence {
            *confidence = level;
        }
        discard
    }
}

/// Where a byte offset lands when the text is counted in UTF-16 units.
fn utf16_index(text: &str, byte: usize) -> usize {
    text[..byte].encode_utf16().count()
}

fn preview(secret: &str) -> String {
    let head: String = secret.chars().take(4).collect();
    format!("{head}…")
}

/// When two findings overlap, keep the more specific rule's, then the more confident, then the
/// longer. Findings that do not overlap anything are all kept.
fn keep_most_specific(mut found: Vec<Finding>) -> Vec<Finding> {
    found.sort_by(|a, b| {
        b.specificity
            .cmp(&a.specificity)
            .then(rank(&b.confidence).cmp(&rank(&a.confidence)))
            .then((b.end - b.start).cmp(&(a.end - a.start)))
            .then(a.start.cmp(&b.start))
    });
    let mut kept: Vec<Finding> = Vec::new();
    for f in found {
        let overlaps = kept.iter().any(|k| f.start < k.end && k.start < f.end);
        if !overlaps {
            kept.push(f);
        }
    }
    kept.sort_by_key(|f| f.start);
    kept
}

#[cfg(test)]
mod tests {
    use super::*;

    fn scanner() -> Scanner {
        Scanner::new(Config::from_json(include_str!("../rules/rules.json")).expect("rules load"))
    }

    /// A deterministic string of `n` characters that look random, built from `alphabet`.
    fn random_like(alphabet: &str, n: usize, seed: u64) -> String {
        let chars: Vec<char> = alphabet.chars().collect();
        let mut x = seed;
        (0..n)
            .map(|_| {
                x = x
                    .wrapping_mul(6364136223846793005)
                    .wrapping_add(1442695040888963407);
                chars[((x >> 33) as usize) % chars.len()]
            })
            .collect()
    }

    const ALNUM: &str = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    #[test]
    fn every_rule_loads_and_compiles() {
        let s = scanner();
        assert!(
            s.warnings().is_empty(),
            "filters not understood: {:?}",
            s.warnings()
        );
        assert!(
            s.compile_failures().is_empty(),
            "regexes the engine cannot compile: {:?}",
            s.compile_failures()
        );
        assert!(
            s.active_rules() > 380,
            "only {} rules active",
            s.active_rules()
        );
    }

    #[test]
    fn finds_a_github_token_and_hides_it() {
        let secret = format!("ghp_{}", random_like(ALNUM, 36, 7));
        let text = format!("here is my token {secret} please fix the build");
        let found = scanner().scan(&text);
        let hit = found
            .iter()
            .find(|f| f.rule.contains("github"))
            .expect("github rule fires");
        assert_eq!(&text[hit.start..hit.end], secret);
        assert_eq!(hit.preview, "ghp_…");
        assert_eq!(hit.length, 40);
        assert!(
            !serde_json::to_string(&found).unwrap().contains(&secret),
            "the secret must not leave the engine"
        );
    }

    #[test]
    fn finds_an_anthropic_key() {
        let key = format!(
            "sk-ant-api03-{}AA",
            random_like(&format!("{ALNUM}_-"), 93, 11)
        );
        let found = scanner().scan(&format!("ANTHROPIC_API_KEY={key}"));
        assert!(
            found.iter().any(|f| f.rule == "anthropic-api-key"),
            "got {:?}",
            found.iter().map(|f| &f.rule).collect::<Vec<_>>()
        );
    }

    #[test]
    fn finds_a_private_key_block() {
        let body = random_like(
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",
            64,
            3,
        );
        let text = format!(
            "-----BEGIN RSA PRIVATE KEY-----\n{body}\n{body}\n-----END RSA PRIVATE KEY-----"
        );
        assert!(scanner()
            .scan(&text)
            .iter()
            .any(|f| f.rule == "private-key"));
    }

    #[test]
    fn ordinary_text_and_code_are_clean() {
        let text = "Can you help me refactor this function? It loops over the users and returns the \
                    ones whose name starts with a. Here is the code:\n\nfn names(users: &[User]) -> Vec<&str> {\n    \
                    users.iter().filter(|u| u.name.starts_with('a')).map(|u| u.name.as_str()).collect()\n}\n";
        assert!(scanner().scan(text).is_empty());
    }

    #[test]
    fn placeholders_are_not_secrets() {
        let text =
            "export API_KEY=your_api_key_here\ntoken: ${GITHUB_TOKEN}\nSECRET=xxxxxxxxxxxxxxxx";
        let found = scanner().scan(text);
        assert!(
            found.is_empty(),
            "false positives: {:?}",
            found.iter().map(|f| (&f.rule, f.start)).collect::<Vec<_>>()
        );
    }

    #[test]
    fn weak_passwords_are_flagged_but_only_as_low_confidence() {
        let found = scanner().scan("db password = \"hunter2hunter2\"");
        let hit = found
            .iter()
            .find(|f| f.rule == "generic-password")
            .expect("generic password rule fires");
        assert_eq!(hit.confidence, "low");
    }

    #[test]
    fn overlapping_findings_are_reported_once() {
        let secret = format!("ghp_{}", random_like(ALNUM, 36, 21));
        let found = scanner().scan(&format!("token = \"{secret}\""));
        assert_eq!(
            found.len(),
            1,
            "{:?}",
            found.iter().map(|f| &f.rule).collect::<Vec<_>>()
        );
    }

    #[test]
    fn offsets_count_utf16_units() {
        let secret = format!("ghp_{}", random_like(ALNUM, 36, 5));
        let text = format!("héllo 🙂 {secret}");
        let hit = scanner()
            .scan(&text)
            .into_iter()
            .find(|f| f.rule.contains("github"))
            .expect("found");
        let units: Vec<u16> = text.encode_utf16().collect();
        assert_eq!(
            String::from_utf16(&units[hit.start..hit.end]).unwrap(),
            secret
        );
    }
}
