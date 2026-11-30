//! The small expression language Betterleaks uses in its `filter` fields.
//!
//! Betterleaks writes filters in CEL. The rules only need a corner of it: boolean logic, a few
//! comparisons, `let` bindings, string and list helpers, and `map` with a block. This module
//! parses that corner and evaluates it against a finding. Anything outside it is a parse error,
//! which the scanner reports instead of guessing.

use base64::Engine as _;
use regex::Regex;
use std::cell::RefCell;
use std::collections::HashMap;

#[derive(Clone, Debug, PartialEq)]
pub enum Value {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    List(Vec<Value>),
    Map(HashMap<String, Value>),
}

#[derive(Clone, Copy, Debug)]
enum Op {
    Or,
    And,
    Eq,
    Ne,
    Lt,
    Le,
    Gt,
    Ge,
    Contains,
    Matches,
    In,
    Add,
    Sub,
    Mul,
    Div,
    Rem,
}

#[derive(Clone, Debug)]
enum Expr {
    Lit(Value),
    Var(String),
    List(Vec<Expr>),
    Not(Box<Expr>),
    Neg(Box<Expr>),
    Bin(Op, Box<Expr>, Box<Expr>),
    Ternary(Box<Expr>, Box<Expr>, Box<Expr>),
    Index(Box<Expr>, Box<Expr>),
    Slice(Box<Expr>, Option<Box<Expr>>, Option<Box<Expr>>),
    Call(String, Vec<Expr>),
    Block(Vec<(String, Expr)>, Box<Expr>),
}

/// A parsed filter, ready to evaluate any number of times.
#[derive(Clone, Debug)]
pub struct Program(Expr);

// ---------------------------------------------------------------- lexer

#[derive(Clone, Debug, PartialEq)]
enum Tok {
    Num(f64),
    Str(String),
    Ident(String),
    Punct(&'static str),
}

const PUNCT: [&str; 25] = [
    "||", "&&", "==", "!=", "<=", ">=", "<", ">", "!", "?", ":", "+", "-", "*", "/", "%", "(", ")",
    "[", "]", "{", "}", ",", ";", "=",
];

fn lex(src: &str) -> Result<Vec<Tok>, String> {
    let chars: Vec<char> = src.chars().collect();
    let mut out = Vec::new();
    let mut i = 0;
    while i < chars.len() {
        let c = chars[i];
        if c.is_whitespace() {
            i += 1;
        } else if c == '/' && chars.get(i + 1) == Some(&'/') {
            while i < chars.len() && chars[i] != '\n' {
                i += 1;
            }
        } else if c == '`' {
            let start = i + 1;
            i = start;
            while i < chars.len() && chars[i] != '`' {
                i += 1;
            }
            if i >= chars.len() {
                return Err("unterminated raw string".into());
            }
            out.push(Tok::Str(chars[start..i].iter().collect()));
            i += 1;
        } else if c == '"' || c == '\'' {
            i += 1;
            let mut s = String::new();
            loop {
                let Some(&d) = chars.get(i) else {
                    return Err("unterminated string".into());
                };
                i += 1;
                if d == c {
                    break;
                }
                if d != '\\' {
                    s.push(d);
                    continue;
                }
                let Some(&e) = chars.get(i) else {
                    return Err("unterminated escape".into());
                };
                i += 1;
                match e {
                    'n' => s.push('\n'),
                    'r' => s.push('\r'),
                    't' => s.push('\t'),
                    'x' | 'u' => {
                        let len = if e == 'x' { 2 } else { 4 };
                        let hex: String = chars[i..(i + len).min(chars.len())].iter().collect();
                        let code = u32::from_str_radix(&hex, 16)
                            .map_err(|_| format!("bad escape \\{e}{hex}"))?;
                        s.push(char::from_u32(code).ok_or("bad escape")?);
                        i += len;
                    }
                    other => s.push(other),
                }
            }
            out.push(Tok::Str(s));
        } else if c.is_ascii_digit() {
            let start = i;
            while i < chars.len() && (chars[i].is_ascii_digit() || chars[i] == '.') {
                i += 1;
            }
            let text: String = chars[start..i].iter().collect();
            out.push(Tok::Num(
                text.parse().map_err(|_| format!("bad number {text}"))?,
            ));
        } else if c.is_alphabetic() || c == '_' || c == '#' {
            let start = i;
            i += 1;
            while i < chars.len() && (chars[i].is_alphanumeric() || chars[i] == '_') {
                i += 1;
            }
            out.push(Tok::Ident(chars[start..i].iter().collect()));
        } else {
            let rest: String = chars[i..(i + 2).min(chars.len())].iter().collect();
            let Some(p) = PUNCT.iter().find(|p| rest.starts_with(**p)) else {
                return Err(format!("unexpected character {c:?}"));
            };
            out.push(Tok::Punct(p));
            i += p.len();
        }
    }
    Ok(out)
}

// ---------------------------------------------------------------- parser

struct Parser {
    toks: Vec<Tok>,
    at: usize,
}

impl Parser {
    fn peek(&self) -> Option<&Tok> {
        self.toks.get(self.at)
    }
    fn is(&self, p: &str) -> bool {
        matches!(self.peek(), Some(Tok::Punct(q)) if *q == p)
    }
    fn eat(&mut self, p: &str) -> bool {
        if self.is(p) {
            self.at += 1;
            true
        } else {
            false
        }
    }
    fn expect(&mut self, p: &str) -> Result<(), String> {
        if self.eat(p) {
            Ok(())
        } else {
            Err(format!("expected {p:?}, found {:?}", self.peek()))
        }
    }
    fn word(&self, w: &str) -> bool {
        matches!(self.peek(), Some(Tok::Ident(i)) if i == w)
    }

    /// `let name = expr;` any number of times, then one final expression.
    fn sequence(&mut self, end: Option<&str>) -> Result<Expr, String> {
        let mut lets = Vec::new();
        while self.word("let") {
            self.at += 1;
            let Some(Tok::Ident(name)) = self.peek().cloned() else {
                return Err("expected a name after let".into());
            };
            self.at += 1;
            self.expect("=")?;
            let value = self.expr()?;
            self.expect(";")?;
            lets.push((name, value));
        }
        let body = self.expr()?;
        self.eat(";");
        if let Some(end) = end {
            self.expect(end)?;
        }
        Ok(if lets.is_empty() {
            body
        } else {
            Expr::Block(lets, Box::new(body))
        })
    }

    fn expr(&mut self) -> Result<Expr, String> {
        let cond = self.or()?;
        if self.eat("?") {
            let a = self.expr()?;
            self.expect(":")?;
            let b = self.expr()?;
            return Ok(Expr::Ternary(Box::new(cond), Box::new(a), Box::new(b)));
        }
        Ok(cond)
    }
    fn or(&mut self) -> Result<Expr, String> {
        let mut left = self.and()?;
        while self.eat("||") {
            left = Expr::Bin(Op::Or, Box::new(left), Box::new(self.and()?));
        }
        Ok(left)
    }
    fn and(&mut self) -> Result<Expr, String> {
        let mut left = self.cmp()?;
        while self.eat("&&") {
            left = Expr::Bin(Op::And, Box::new(left), Box::new(self.cmp()?));
        }
        Ok(left)
    }
    fn cmp(&mut self) -> Result<Expr, String> {
        let mut left = self.add()?;
        loop {
            let op = if self.eat("==") {
                Op::Eq
            } else if self.eat("!=") {
                Op::Ne
            } else if self.eat("<=") {
                Op::Le
            } else if self.eat(">=") {
                Op::Ge
            } else if self.eat("<") {
                Op::Lt
            } else if self.eat(">") {
                Op::Gt
            } else if self.word("contains") {
                self.at += 1;
                Op::Contains
            } else if self.word("matches") {
                self.at += 1;
                Op::Matches
            } else if self.word("in") {
                self.at += 1;
                Op::In
            } else {
                return Ok(left);
            };
            left = Expr::Bin(op, Box::new(left), Box::new(self.add()?));
        }
    }
    fn add(&mut self) -> Result<Expr, String> {
        let mut left = self.mul()?;
        loop {
            let op = if self.eat("+") {
                Op::Add
            } else if self.eat("-") {
                Op::Sub
            } else {
                return Ok(left);
            };
            left = Expr::Bin(op, Box::new(left), Box::new(self.mul()?));
        }
    }
    fn mul(&mut self) -> Result<Expr, String> {
        let mut left = self.unary()?;
        loop {
            let op = if self.eat("*") {
                Op::Mul
            } else if self.eat("/") {
                Op::Div
            } else if self.eat("%") {
                Op::Rem
            } else {
                return Ok(left);
            };
            left = Expr::Bin(op, Box::new(left), Box::new(self.unary()?));
        }
    }
    fn unary(&mut self) -> Result<Expr, String> {
        if self.eat("!") {
            return Ok(Expr::Not(Box::new(self.unary()?)));
        }
        if self.eat("-") {
            return Ok(Expr::Neg(Box::new(self.unary()?)));
        }
        self.postfix()
    }
    fn postfix(&mut self) -> Result<Expr, String> {
        let mut e = self.primary()?;
        while self.eat("[") {
            let from = if self.is(":") {
                None
            } else {
                Some(Box::new(self.expr()?))
            };
            if self.eat(":") {
                let to = if self.is("]") {
                    None
                } else {
                    Some(Box::new(self.expr()?))
                };
                self.expect("]")?;
                e = Expr::Slice(Box::new(e), from, to);
            } else {
                self.expect("]")?;
                e = Expr::Index(Box::new(e), from.ok_or("empty index")?);
            }
        }
        Ok(e)
    }
    fn primary(&mut self) -> Result<Expr, String> {
        match self.peek().cloned() {
            Some(Tok::Num(n)) => {
                self.at += 1;
                Ok(Expr::Lit(Value::Num(n)))
            }
            Some(Tok::Str(s)) => {
                self.at += 1;
                Ok(Expr::Lit(Value::Str(s)))
            }
            Some(Tok::Ident(name)) => {
                self.at += 1;
                match name.as_str() {
                    "true" => return Ok(Expr::Lit(Value::Bool(true))),
                    "false" => return Ok(Expr::Lit(Value::Bool(false))),
                    "null" => return Ok(Expr::Lit(Value::Null)),
                    _ => {}
                }
                if self.eat("(") {
                    let mut args = Vec::new();
                    while !self.is(")") {
                        args.push(self.expr()?);
                        if !self.eat(",") {
                            break;
                        }
                    }
                    self.expect(")")?;
                    return Ok(Expr::Call(name, args));
                }
                Ok(Expr::Var(name))
            }
            Some(Tok::Punct("(")) => {
                self.at += 1;
                self.sequence(Some(")"))
            }
            Some(Tok::Punct("{")) => {
                self.at += 1;
                self.sequence(Some("}"))
            }
            Some(Tok::Punct("[")) => {
                self.at += 1;
                let mut items = Vec::new();
                while !self.is("]") {
                    items.push(self.expr()?);
                    if !self.eat(",") {
                        break;
                    }
                }
                self.expect("]")?;
                Ok(Expr::List(items))
            }
            other => Err(format!("unexpected {other:?}")),
        }
    }
}

impl Program {
    pub fn parse(src: &str) -> Result<Program, String> {
        let mut p = Parser {
            toks: lex(src)?,
            at: 0,
        };
        let e = p.sequence(None)?;
        if p.at != p.toks.len() {
            return Err(format!("unexpected {:?} after the expression", p.peek()));
        }
        Ok(Program(e))
    }
}

// ---------------------------------------------------------------- evaluation

/// What a filter can see: the finding, the attributes of where it came from, and the confidence
/// the filter may change with `setConfidence`.
pub struct Context<'a> {
    pub finding: &'a HashMap<String, Value>,
    pub attributes: &'a HashMap<String, Value>,
    pub confidence: Option<String>,
}

/// Evaluates programs. Regular expressions used by filters are compiled once and kept.
#[derive(Default)]
pub struct Evaluator {
    regexes: RefCell<HashMap<String, Option<Regex>>>,
}

struct Run<'a, 'b> {
    ev: &'a Evaluator,
    ctx: &'a mut Context<'b>,
    scope: Vec<(String, Value)>,
}

impl Evaluator {
    /// True when the filter says to discard the finding. A filter that fails to run keeps it,
    /// because for a tool that blocks leaks the safe mistake is to report too much.
    pub fn discards(&self, program: &Program, ctx: &mut Context) -> bool {
        let mut run = Run {
            ev: self,
            ctx,
            scope: Vec::new(),
        };
        matches!(run.eval(&program.0), Ok(Value::Bool(true)))
    }

    fn regex(&self, pattern: &str) -> Option<Regex> {
        let mut cache = self.regexes.borrow_mut();
        cache
            .entry(pattern.to_string())
            .or_insert_with(|| crate::syntax::compile(pattern))
            .clone()
    }
}

pub fn entropy(s: &str) -> f64 {
    let mut counts: HashMap<char, usize> = HashMap::new();
    let mut total = 0usize;
    for c in s.chars() {
        *counts.entry(c).or_default() += 1;
        total += 1;
    }
    if total == 0 {
        return 0.0;
    }
    counts
        .values()
        .map(|&n| {
            let p = n as f64 / total as f64;
            -p * p.log2()
        })
        .sum()
}

fn truthy(v: &Value) -> bool {
    matches!(v, Value::Bool(true))
}

fn text<'v>(v: &'v Value, what: &str) -> Result<&'v str, String> {
    match v {
        Value::Str(s) => Ok(s),
        other => Err(format!("{what} wants a string, got {other:?}")),
    }
}

fn number(v: &Value, what: &str) -> Result<f64, String> {
    match v {
        Value::Num(n) => Ok(*n),
        other => Err(format!("{what} wants a number, got {other:?}")),
    }
}

/// Cut a string by byte offsets, moving each end onto a character boundary.
fn slice(s: &str, from: f64, to: f64) -> String {
    let clamp = |n: f64| (n.max(0.0) as usize).min(s.len());
    let mut a = clamp(from);
    let mut b = clamp(to);
    while !s.is_char_boundary(a) {
        a -= 1;
    }
    while !s.is_char_boundary(b) {
        b -= 1;
    }
    if a >= b {
        String::new()
    } else {
        s[a..b].to_string()
    }
}

impl Run<'_, '_> {
    fn eval(&mut self, e: &Expr) -> Result<Value, String> {
        match e {
            Expr::Lit(v) => Ok(v.clone()),
            Expr::Var(name) => self.var(name),
            Expr::List(items) => Ok(Value::List(
                items
                    .iter()
                    .map(|i| self.eval(i))
                    .collect::<Result<_, _>>()?,
            )),
            Expr::Not(x) => Ok(Value::Bool(!truthy(&self.eval(x)?))),
            Expr::Neg(x) => Ok(Value::Num(-number(&self.eval(x)?, "-")?)),
            Expr::Ternary(c, a, b) => {
                if truthy(&self.eval(c)?) {
                    self.eval(a)
                } else {
                    self.eval(b)
                }
            }
            Expr::Bin(op, a, b) => self.binary(*op, a, b),
            Expr::Index(x, i) => self.index(x, i),
            Expr::Slice(x, from, to) => {
                let s = self.eval(x)?;
                let from = match from {
                    Some(f) => number(&self.eval(f)?, "slice")?,
                    None => 0.0,
                };
                let to = match to {
                    Some(t) => number(&self.eval(t)?, "slice")?,
                    None => f64::MAX,
                };
                Ok(Value::Str(slice(text(&s, "slice")?, from, to)))
            }
            Expr::Block(lets, body) => {
                let depth = self.scope.len();
                for (name, value) in lets {
                    let v = self.eval(value)?;
                    self.scope.push((name.clone(), v));
                }
                let result = self.eval(body);
                self.scope.truncate(depth);
                result
            }
            Expr::Call(name, args) => self.call(name, args),
        }
    }

    fn var(&self, name: &str) -> Result<Value, String> {
        if let Some((_, v)) = self.scope.iter().rev().find(|(n, _)| n == name) {
            return Ok(v.clone());
        }
        match name {
            "finding" => Ok(Value::Map(self.ctx.finding.clone())),
            "attributes" => Ok(Value::Map(self.ctx.attributes.clone())),
            _ => Err(format!("unknown name {name}")),
        }
    }

    fn index(&mut self, x: &Expr, i: &Expr) -> Result<Value, String> {
        let base = self.eval(x)?;
        let key = self.eval(i)?;
        match (base, key) {
            (Value::Map(m), Value::Str(k)) => {
                Ok(m.get(&k).cloned().unwrap_or(Value::Str(String::new())))
            }
            (Value::List(l), Value::Num(n)) => l
                .get(n as usize)
                .cloned()
                .ok_or_else(|| "index out of range".to_string()),
            (b, k) => Err(format!("cannot index {b:?} with {k:?}")),
        }
    }

    fn binary(&mut self, op: Op, a: &Expr, b: &Expr) -> Result<Value, String> {
        match op {
            Op::Or => {
                return Ok(Value::Bool(
                    truthy(&self.eval(a)?) || truthy(&self.eval(b)?),
                ));
            }
            Op::And => {
                return Ok(Value::Bool(
                    truthy(&self.eval(a)?) && truthy(&self.eval(b)?),
                ));
            }
            _ => {}
        }
        let (l, r) = (self.eval(a)?, self.eval(b)?);
        Ok(match op {
            Op::Eq => Value::Bool(l == r),
            Op::Ne => Value::Bool(l != r),
            Op::Lt => Value::Bool(number(&l, "<")? < number(&r, "<")?),
            Op::Le => Value::Bool(number(&l, "<=")? <= number(&r, "<=")?),
            Op::Gt => Value::Bool(number(&l, ">")? > number(&r, ">")?),
            Op::Ge => Value::Bool(number(&l, ">=")? >= number(&r, ">=")?),
            Op::Contains => Value::Bool(text(&l, "contains")?.contains(text(&r, "contains")?)),
            Op::Matches => {
                let subject = text(&l, "matches")?;
                Value::Bool(
                    self.ev
                        .regex(text(&r, "matches")?)
                        .is_some_and(|re| re.is_match(subject)),
                )
            }
            Op::In => match r {
                Value::List(items) => Value::Bool(items.contains(&l)),
                other => return Err(format!("in wants a list, got {other:?}")),
            },
            Op::Add => match (l, r) {
                (Value::Str(x), Value::Str(y)) => Value::Str(x + &y),
                (Value::Num(x), Value::Num(y)) => Value::Num(x + y),
                (x, y) => return Err(format!("cannot add {x:?} and {y:?}")),
            },
            Op::Sub => Value::Num(number(&l, "-")? - number(&r, "-")?),
            Op::Mul => Value::Num(number(&l, "*")? * number(&r, "*")?),
            Op::Div => Value::Num(number(&l, "/")? / number(&r, "/")?),
            Op::Rem => Value::Num(number(&l, "%")? % number(&r, "%")?),
            Op::Or | Op::And => unreachable!(),
        })
    }

    fn call(&mut self, name: &str, args: &[Expr]) -> Result<Value, String> {
        // `map` runs its second argument once per item, so it must not be evaluated up front.
        if name == "map" {
            let [list, body] = args else {
                return Err("map wants a list and a block".into());
            };
            let Value::List(items) = self.eval(list)? else {
                return Err("map wants a list".into());
            };
            let mut out = Vec::with_capacity(items.len());
            for item in items {
                let depth = self.scope.len();
                self.scope.push(("#".into(), item));
                let v = self.eval(body);
                self.scope.truncate(depth);
                out.push(v?);
            }
            return Ok(Value::List(out));
        }
        let v: Vec<Value> = args
            .iter()
            .map(|a| self.eval(a))
            .collect::<Result<_, _>>()?;
        let arg = |i: usize| {
            v.get(i)
                .ok_or_else(|| format!("{name} is missing an argument"))
        };
        match name {
            "entropy" => Ok(Value::Num(entropy(text(arg(0)?, name)?))),
            // Betterleaks counts tokens with a language-model tokenizer. Without one it reports
            // zero, which is what Betterleaks itself does when no tokenizer is loaded.
            "tokenRatio" => Ok(Value::Num(0.0)),
            "len" => Ok(Value::Num(match arg(0)? {
                Value::Str(s) => s.chars().count(),
                Value::List(l) => l.len(),
                other => return Err(format!("len of {other:?}")),
            } as f64)),
            "lower" => Ok(Value::Str(text(arg(0)?, name)?.to_lowercase())),
            "repeat" => Ok(Value::Str(
                text(arg(0)?, name)?.repeat(number(arg(1)?, name)?.max(0.0) as usize),
            )),
            "max" => Ok(Value::Num(
                number(arg(0)?, name)?.max(number(arg(1)?, name)?),
            )),
            "min" => Ok(Value::Num(
                number(arg(0)?, name)?.min(number(arg(1)?, name)?),
            )),
            "containsAny" => {
                let s = text(arg(0)?, name)?;
                let Value::List(items) = arg(1)? else {
                    return Err("containsAny wants a list".into());
                };
                Ok(Value::Bool(items.iter().any(
                    |i| matches!(i, Value::Str(p) if s.contains(p.as_str())),
                )))
            }
            "matchesAny" => {
                let s = text(arg(0)?, name)?;
                let Value::List(items) = arg(1)? else {
                    return Err("matchesAny wants a list".into());
                };
                Ok(Value::Bool(items.iter().any(|i| match i {
                    Value::Str(p) => self.ev.regex(p).is_some_and(|re| re.is_match(s)),
                    _ => false,
                })))
            }
            "findMatch" => {
                let s = text(arg(0)?, name)?;
                let found = self
                    .ev
                    .regex(text(arg(1)?, name)?)
                    .and_then(|re| re.find(s).map(|m| m.as_str().to_string()));
                Ok(Value::Str(found.unwrap_or_default()))
            }
            "replace" => {
                let s = text(arg(0)?, name)?;
                let (from, to) = (text(arg(1)?, name)?, text(arg(2)?, name)?);
                let n = if v.len() > 3 {
                    number(arg(3)?, name)?
                } else {
                    -1.0
                };
                Ok(Value::Str(if n < 0.0 {
                    s.replace(from, to)
                } else {
                    s.replacen(from, to, n as usize)
                }))
            }
            "split" => {
                let (s, sep) = (text(arg(0)?, name)?, text(arg(1)?, name)?);
                Ok(Value::List(
                    s.split(sep).map(|p| Value::Str(p.to_string())).collect(),
                ))
            }
            "join" => {
                let Value::List(items) = arg(0)? else {
                    return Err("join wants a list".into());
                };
                let sep = text(arg(1)?, name)?;
                let parts: Vec<&str> = items
                    .iter()
                    .filter_map(|i| {
                        if let Value::Str(s) = i {
                            Some(s.as_str())
                        } else {
                            None
                        }
                    })
                    .collect();
                Ok(Value::Str(parts.join(sep)))
            }
            "fromBase64" => {
                let s = text(arg(0)?, name)?.trim_end_matches('=');
                let bytes = base64::engine::general_purpose::STANDARD_NO_PAD
                    .decode(s)
                    .or_else(|_| base64::engine::general_purpose::URL_SAFE_NO_PAD.decode(s))
                    .unwrap_or_default();
                Ok(Value::Str(String::from_utf8_lossy(&bytes).into_owned()))
            }
            "setConfidence" => {
                self.ctx.confidence = Some(text(arg(0)?, name)?.to_string());
                Ok(Value::Null)
            }
            other => Err(format!("unknown function {other}")),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn run(src: &str, secret: &str) -> bool {
        let program = Program::parse(src).expect("parses");
        let finding = HashMap::from([("secret".to_string(), Value::Str(secret.to_string()))]);
        let attributes = HashMap::new();
        let mut ctx = Context {
            finding: &finding,
            attributes: &attributes,
            confidence: None,
        };
        Evaluator::default().discards(&program, &mut ctx)
    }

    #[test]
    fn entropy_cutoff() {
        assert!(run(r#"entropy(finding["secret"]) < 3.5"#, "aaaaaaaa"));
        assert!(!run(
            r#"entropy(finding["secret"]) < 3.5"#,
            "q8Zk2Lp9XvB4nM7w"
        ));
    }

    #[test]
    fn lets_ternary_and_helpers() {
        let src = r#"
            // a comment
            let parts = split(finding["secret"], ".");
            let n = len(parts) == 3 ? 1 : 0;
            n == 0 || matchesAny(finding["secret"], [`^x`]) || containsAny(finding["secret"], ["zz"])
        "#;
        assert!(!run(src, "a.b.c"));
        assert!(run(src, "a.b"));
        assert!(run(src, "x.y.z"));
    }

    #[test]
    fn map_with_block_and_slices() {
        let src =
            r#"join(map(split(finding["secret"], ","), { let t = lower(#); t }), "+") == "a+b""#;
        assert!(run(src, "A,B"));
        assert!(run(r#"finding["secret"][1:3] == "bc""#, "abcd"));
    }
}
