// Build the scanning engine: compile the Rust crate to WebAssembly and generate its JavaScript
// glue into src/engine/.
//
//   npm run build:engine
//
// Needs Rust with the wasm32-unknown-unknown target (`rustup target add wasm32-unknown-unknown`)
// and wasm-bindgen-cli at the same version as the wasm-bindgen crate in engine/Cargo.lock
// (`cargo install wasm-bindgen-cli --version <that version>`).
import {execFileSync} from 'node:child_process';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const engine = path.join(root, 'engine');
const run = (command, args, cwd = root) => execFileSync(command, args, {cwd, stdio: 'inherit'});

run('cargo', ['build', '--release', '--target', 'wasm32-unknown-unknown', '--lib'], engine);
run('wasm-bindgen', [
  '--target',
  'web',
  '--out-dir',
  path.join(root, 'src/engine'),
  path.join(engine, 'target/wasm32-unknown-unknown/release/leakcat_engine.wasm')
]);
