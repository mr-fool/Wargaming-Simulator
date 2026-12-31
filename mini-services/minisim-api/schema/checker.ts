/**
 * The primitive checks every field validator is built from: object/array
 * shapes, finite numbers with ranges, bounded text, enums and [x, y] pairs.
 * A `Checker` accumulates issues with JSON paths instead of throwing, so one
 * pass reports every problem in a payload.
 */
import { LIMITS } from "./limits.js";

export interface Issue {
  /** JSON path to the offending value, e.g. `scenario.platforms[1].pos[0]`. */
  path: string;
  /** Stable machine-readable reason. */
  code: string;
  message: string;
}

export type Result<T> = { ok: true; value: T } | { ok: false; issues: Issue[] };

export type Obj = Record<string, unknown>;

export const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
export const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export interface NumRule {
  min?: number;
  max?: number;
  integer?: boolean;
}

export class Checker {
  readonly issues: Issue[] = [];
  readonly root: string;

  constructor(root: string) {
    this.root = root;
  }

  add(path: string, code: string, message: string): void {
    this.issues.push({ path, code, message });
  }

  /** Required object. */
  object(value: unknown, path: string): Obj | null {
    if (!isObj(value)) {
      this.add(path, "type", "must be an object");
      return null;
    }
    return value;
  }

  /** Optional object: `undefined`/`null` are fine, anything else must be an object. */
  optionalObject(value: unknown, path: string): Obj | null {
    if (value === undefined || value === null) return null;
    return this.object(value, path);
  }

  array(value: unknown, path: string, max: number, required = true): unknown[] | null {
    if (value === undefined || value === null) {
      if (required) this.add(path, "missing", "is required");
      return null;
    }
    if (!Array.isArray(value)) {
      this.add(path, "type", "must be an array");
      return null;
    }
    if (value.length > max) {
      this.add(path, "too_many", `must contain at most ${max} entries (got ${value.length})`);
      return null;
    }
    return value;
  }

  number(parent: Obj, key: string, path: string, rule: NumRule = {}): number | undefined {
    const value = parent[key];
    if (value === undefined || value === null) return undefined;
    return this.checkNumber(value, `${path}.${key}`, rule);
  }

  requiredNumber(parent: Obj, key: string, path: string, rule: NumRule = {}): number | undefined {
    const value = parent[key];
    if (value === undefined || value === null) {
      this.add(`${path}.${key}`, "missing", "is required");
      return undefined;
    }
    return this.checkNumber(value, `${path}.${key}`, rule);
  }

  checkNumber(value: unknown, path: string, rule: NumRule = {}): number | undefined {
    if (!isNum(value)) {
      this.add(path, "type", "must be a finite number");
      return undefined;
    }
    if (rule.integer && !Number.isInteger(value)) {
      this.add(path, "not_integer", "must be an integer");
      return undefined;
    }
    if (rule.min !== undefined && value < rule.min) {
      this.add(path, "out_of_range", `must be >= ${rule.min} (got ${value})`);
      return undefined;
    }
    if (rule.max !== undefined && value > rule.max) {
      this.add(path, "out_of_range", `must be <= ${rule.max} (got ${value})`);
      return undefined;
    }
    return value;
  }

  text(
    parent: Obj,
    key: string,
    path: string,
    opts: { max?: number; required?: boolean; allowEmpty?: boolean } = {},
  ): string | undefined {
    const value = parent[key];
    const at = path ? `${path}.${key}` : key;
    if (value === undefined || value === null) {
      if (opts.required) this.add(at, "missing", "is required");
      return undefined;
    }
    if (typeof value !== "string") {
      this.add(at, "type", "must be a string");
      return undefined;
    }
    if (!opts.allowEmpty && value.trim() === "") {
      this.add(at, "empty", "must not be empty");
      return undefined;
    }
    const max = opts.max ?? LIMITS.maxTextLength;
    if (value.length > max) {
      this.add(at, "too_long", `must be at most ${max} characters`);
      return undefined;
    }
    return value;
  }

  enumValue<T extends string>(
    parent: Obj,
    key: string,
    path: string,
    allowed: readonly T[],
    opts: { required?: boolean } = {},
  ): T | undefined {
    const value = parent[key];
    const at = path ? `${path}.${key}` : key;
    if (value === undefined || value === null) {
      if (opts.required) this.add(at, "missing", "is required");
      return undefined;
    }
    if (typeof value !== "string" || !allowed.includes(value as T)) {
      this.add(at, "unknown_value", `must be one of ${allowed.join(", ")}`);
      return undefined;
    }
    return value as T;
  }

  bool(parent: Obj, key: string, path: string): boolean | undefined {
    const value = parent[key];
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "boolean") {
      this.add(`${path}.${key}`, "type", "must be a boolean");
      return undefined;
    }
    return value;
  }

  pair(value: unknown, path: string): [number, number] | undefined {
    if (!Array.isArray(value) || value.length !== 2) {
      this.add(path, "type", "must be a [x, y] pair");
      return undefined;
    }
    const x = this.checkNumber(value[0], `${path}[0]`, { min: -LIMITS.maxCoordinate, max: LIMITS.maxCoordinate });
    const y = this.checkNumber(value[1], `${path}[1]`, { min: -LIMITS.maxCoordinate, max: LIMITS.maxCoordinate });
    if (x === undefined || y === undefined) return undefined;
    return [x, y];
  }
}
