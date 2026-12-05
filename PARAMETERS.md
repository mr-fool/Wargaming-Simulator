# Parameters and Configuration

This document covers **general application/runtime configuration and data-documentation conventions**. It is not a catalogue of domain-model, tactical, weapon, targeting, or sensor parameters.

The guiding rule is simple: document only what the current implementation defines. A UI label is not enough to establish a field's type, unit, default, valid range, or behaviour.

## 1. Runtime requirements

| Setting | Type | Required value | Notes |
|---|---|---|---|
| Node.js runtime | Runtime version | `20+` | Used by the frontend and Node.js backend projects. |
| Python runtime | Runtime version | `3.9+` | Used by the Python engine integration. |
| npm | Package manager | Version bundled with the installed Node.js release | Install dependencies separately at the repository root and in `mini-services/minisim-api/`. |

## 2. Environment variables

### `PYTHON_BIN`

| Attribute | Value |
|---|---|
| Name | `PYTHON_BIN` |
| Purpose | Selects the Python executable name/path used by the backend integration. |
| Type | String |
| Documented default | `python` |
| Example override | `py` (PowerShell on some Windows installations) |
| Scope | Environment of the backend process |

PowerShell example:

```powershell
$env:PYTHON_BIN = "py"
cd mini-services/minisim-api
npm run dev
```

If the variable is not set, the documented fallback is `python`. Confirm the implementation before changing that fallback.

## 3. Application endpoints and ports

The documented browser frontend is opened at:

| Component | Address | Source |
|---|---|---|
| Frontend development server | `http://localhost:3000` | Project setup instructions |

The backend address and port are not specified here because they should be copied from the current service configuration rather than guessed. If the backend port changes, update the README, this table, and any relevant development configuration together.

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
| `PYTHON_BIN` | String | `python` | N/A | Executable name or path | Python executable used by the backend integration | Verify backend implementation |

## 8. Keeping this document accurate

Before adding a parameter:

1. Find its definition in source code or a schema.
2. Find where it is validated and where its default is applied.
3. Check tests for edge cases.
4. Confirm the unit from implementation or an authoritative project specification.
5. Record the source location.
6. Update this document whenever the implementation changes.

If a field's unit, default, or accepted range cannot be confirmed, say so explicitly rather than supplying a plausible-sounding value.
