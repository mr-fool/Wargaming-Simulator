import test from "node:test";
import assert from "node:assert/strict";

import {
  formatVerificationIssue,
  formatVerificationRow,
  parseApiError,
  toApiErrorDetails,
} from "../../src/lib/api.js";

test("API verification errors preserve status, code and structured issues", () => {
  const text = JSON.stringify({
    error: "scenario failed validation",
    code: "invalid_scenario",
    issues: [
      { path: "scenario.objects[0].sequence[0]", code: "unknown_value", message: "unknown step" },
      { path: "scenario.objects[0].orbit", code: "required", message: "orbit is required" },
    ],
    rows: [{ step: 0, at: 120, label: "BURN", dv_ms: 42.5, ok: false, why: "insufficient delta-v" }],
  });

  const error = parseApiError(400, text);
  const details = toApiErrorDetails(error);

  assert.equal(details.status, 400);
  assert.equal(details.code, "invalid_scenario");
  assert.equal(details.message, "scenario failed validation");
  assert.equal(details.issues?.length, 2);
  assert.equal(details.rows?.length, 1);
  assert.equal(
    formatVerificationIssue(details.issues![0]),
    "scenario.objects[0].sequence[0]: unknown step [unknown_value]",
  );
  assert.equal(
    formatVerificationRow(details.rows![0]),
    "BURN step 1 at 120s (42.5 m/s): insufficient delta-v",
  );
});

test("plain-text API failures remain available as actionable messages", () => {
  const error = parseApiError(502, "child process crashed");
  assert.equal(toApiErrorDetails(error).message, "child process crashed");
  assert.equal(toApiErrorDetails(error).status, 502);
});
