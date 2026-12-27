import assert from "node:assert/strict";
import { test } from "node:test";
import { getStatus } from "./status.ts";

test("maps counts to statuses at each boundary", () => {
  assert.equal(getStatus(null), "Unknown");
  assert.equal(getStatus(0), "Full");
  assert.equal(getStatus(1), "Filling");
  assert.equal(getStatus(20), "Filling");
  assert.equal(getStatus(21), "Open");
});
