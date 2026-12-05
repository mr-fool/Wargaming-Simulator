# Parameters and Configuration

This document covers **general application/runtime configuration and data-documentation conventions**. It is not a catalogue of domain-model, tactical, weapon, targeting, or sensor parameters.

The guiding rule is simple: document only what the current implementation defines. A UI label is not enough to establish a field's type, unit, default, valid range, or behaviour.

## 1. Runtime requirements

| Setting | Type | Required value | Notes |
|---|---|---|---|
| Node.js runtime | Runtime version | `20+` | Used by the frontend and Node.js backend projects. |
| Python runtime | Runtime version | `3.9+` | Used by the Python engine integration. Standard library only; no packages to install (see README). |
| npm | Package manager | Version bundled with the installed Node.js release | Install dependencies separately at the repository root and in `mini-services/minisim-api/`. |

## 2. Environment variables

### `PYTHON_BIN`

| Attribute | Value |
|---|---|
| Name | `PYTHON_BIN` |
| Purpose | Selects the Python executable name/path used by the backend integration. |
| Type | String |
| Default | `python` on Windows, `python3` on macOS/Linux |
| Example override | `py` (PowerShell on some Windows installations) |
| Scope | Environment of the backend process (also passed through by `npm run desktop`) |
| Defined in | `mini-services/minisim-api/index.ts`, constant `PYTHON_BIN`; same rule in `electron/main.cjs`, `startBackend()` |

PowerShell example:

```powershell
$env:PYTHON_BIN = "py"
cd mini-services/minisim-api
npm run dev
```

If the variable is not set, the backend uses `python` on Windows and `python3` on other platforms. The value is not validated; if it cannot be started, the run request fails and the error is returned to the frontend.

### `NEXT_PUBLIC_API_BASE`

| Attribute | Value |
|---|---|
| Name | `NEXT_PUBLIC_API_BASE` |
| Purpose | Base address the frontend uses for all backend requests. |
| Type | String (URL, no trailing slash) |
| Default | `http://localhost:3031` |
| Scope | Environment of the frontend process; read when the frontend starts. `npm run desktop` sets it to `http://localhost:3031`. |
| Defined in | `src/lib/api.ts`, constant `BASE`; set in `electron/main.cjs`, `startNext()` |

## 3. Application endpoints and ports

| Component | Address | Configurable? | Defined in |
|---|---|---|---|
| Frontend development server | `http://localhost:3000` | No (fixed in scripts) | `package.json` (`dev`, `start`), `electron/main.cjs` (`NEXT_URL`) |
| Backend service | `http://localhost:3031` | No (constant) | `mini-services/minisim-api/index.ts` (`PORT`); also `electron/main.cjs` (`BACKEND_URL`) and `src/lib/api.ts` (`BASE`) |

If the backend port changes, update all three locations above, the README, and this table together.

### Backend endpoints

All responses are JSON. Errors are returned as `{"error": "<message>"}`.

| Method | Path | Purpose | Calls Python? |
|---|---|---|---|
| GET | `/health` | Liveness check; returns `{"ok": true, "port": 3031, "ts": <time>}` | No |
| GET | `/presets` | Unit and satellite templates offered by the editor | No |
| GET | `/scenarios` | List of bundled scenario files (excluding `catalogue.json`) | No |
| GET | `/scenarios/<name>` | One scenario file; `<name>` may contain letters, digits, `_` and `-` | No |
| GET | `/catalogue` | The satellite catalogue (`catalogue.json`) | No |
| GET | `/empty-space` | A blank space scenario | No |
| POST | `/run` | Runs a scenario; body `{"scenario": {...}, "seed": <number, optional>}`. The frontend always sends `seed: 7` (`src/app/page.tsx`). | `run_scenario.py` |
| POST | `/verify-mission` | Checks one object's mission steps; body `{"scenario": {...}, "object": "<name>"}` | `verify_mission.py` |

Defined in `mini-services/minisim-api/index.ts` (the `createServer` route handler).

### Python process contract

The backend writes the request body to a temporary JSON file, runs `<PYTHON_BIN> <script> <file>`, and deletes the file afterwards (`runPython()` in `index.ts`). The script prints one JSON object to standard output.

| Outcome | Backend response |
|---|---|
| Exit code 0 and valid JSON output | `200` with the script's JSON |
| Non-zero exit code | `500` with `error` set to the script's standard-error output |
| Exit code 0 but output is not JSON | `500` with `error: "bad python output"` |
| Process takes longer than 60 seconds | Process is stopped; treated as a failure (`500`) |

The process runs synchronously, so the backend handles one request at a time while Python is running.

## 4. General field documentation standard

For each user-facing application field that is safe and appropriate to document, use this template:

| Attribute | What to record |
|---|---|
| Field name | Exact key/property name used by the application. |
| Display label | Text shown in the interface, if different from the key. |
| Description | Plain-language explanation of the field's purpose. |
| Data type | String, number, integer, boolean, enum, array, object, or other actual type. |
| Required? | Whether omission is rejected, accepted, or replaced with a default. |
| Default | Exact default from source code or schema; write “none” if no default exists. |
| Units | Exact unit, if defined by the implementation. Otherwise write “not specified”. |
| Allowed values/range | Actual validation constraints, not guessed recommendations. |
| Validation | What the application checks and what happens when validation fails. |
| Example | A minimal, non-sensitive example that matches the schema. |
| Source | File and symbol that define or validate the field. |

Do not fill in a value merely to make the table look complete. Use “not defined in code” or “not verified” when appropriate.

## 5. Types, units, and defaults

### Numeric values

For every numeric field, distinguish:
- integer from floating-point;
- whether zero is valid;
- whether negative values are accepted;
- whether the field is optional;
- whether the code applies a default;
- whether the field has a unit.

A numeric value does not imply a unit. Never infer metres, kilometres, seconds, degrees, percentages, or any other unit from the field name alone.

### Enumerated values

List only values accepted by the current schema or validation logic. Include the behaviour for an unknown value.

### Booleans

State the actual default. Do not assume an omitted boolean is equivalent to `false` unless the implementation does so.

### Arrays and objects

Document the expected shape, whether an empty collection is accepted, and whether nested properties are required. Use the schema or validation code as the source of truth.

## 6. Validation and error handling

**Current state:** the backend does not validate request bodies. It passes them unchanged to Python, and validation happens only where the Python engine rejects bad input (reported as a `500` with Python's error text). The frontend shows the last part of that message. There are no automated tests in the repository yet.

Document validation at the layer where it occurs:

- frontend validation improves the user experience but is not a substitute for backend validation;
- backend validation should reject malformed or unsupported input before passing it to another process;
- process-level errors should be surfaced as clear application errors;
- error messages should identify the invalid field where practical without exposing secrets or sensitive data.

For each validation rule, record the source file and test that verifies it, if one exists.

## 7. Recommended configuration table for future additions

Use this format when adding a verified general application setting:

| Name | Type | Default | Units | Allowed values | Description | Defined in |
|---|---|---|---|---|---|---|
| `PYTHON_BIN` | String | `python` (Windows), `python3` (macOS/Linux) | N/A | Executable name or path; not validated | Python executable used by the backend integration | `mini-services/minisim-api/index.ts` (`PYTHON_BIN`) |
| `NEXT_PUBLIC_API_BASE` | String | `http://localhost:3031` | N/A | URL; not validated | Backend address used by the frontend | `src/lib/api.ts` (`BASE`) |

## 8. Keeping this document accurate

Before adding a parameter:

1. Find its definition in source code or a schema.
2. Find where it is validated and where its default is applied.
3. Check tests for edge cases (none exist yet; note this when documenting).
4. Confirm the unit from implementation or an authoritative project specification.
5. Record the source location.
6. Update this document whenever the implementation changes.

If a field's unit, default, or accepted range cannot be confirmed, say so explicitly rather than supplying a plausible-sounding value.
