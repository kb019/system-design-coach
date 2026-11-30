/* tslint:disable */
/* eslint-disable */

/**
 * What JavaScript holds on to: a loaded rule set that can scan any number of messages.
 */
export class Engine {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * The bundled rules, or a rule file of your own (Betterleaks TOML) when `toml` is given.
     */
    constructor(toml?: string | null);
    /**
     * How many rules are loaded and able to run.
     */
    ruleCount(): number;
    /**
     * Scan a message. Returns JSON: a list of `{rule, description, confidence, start, end, line,
     * preview, length}`. The secret itself never leaves the engine, only where it is.
     */
    scan(text: string): string;
    /**
     * Rules that were left out and why, as JSON.
     */
    skipped(): string;
    /**
     * Problems found while loading, as JSON.
     */
    warnings(): string;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_engine_free: (a: number, b: number) => void;
    readonly engine_new: (a: number, b: number) => [number, number, number];
    readonly engine_ruleCount: (a: number) => number;
    readonly engine_scan: (a: number, b: number, c: number) => [number, number];
    readonly engine_skipped: (a: number) => [number, number];
    readonly engine_warnings: (a: number) => [number, number];
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
