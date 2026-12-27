import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseGarages } from "./parseGarages.ts";

const html = readFileSync(
  new URL("../fixtures/garages.html", import.meta.url),
  "utf8",
).replace(/\r\n/g, "\n");

/** Edits the fixture, failing if the text to change isn't there. */
function edit(from: string, to: string) {
  assert.ok(html.includes(from), `fixture is missing: ${from}`);
  return html.replace(from, to);
}

test("sums Gold and Orange across levels in the saved page", () => {
  assert.deepEqual(parseGarages(html), [
    { id: "PS1", gold: 0, orange: 0 + 123 + 154 },
    { id: "PS3", gold: 175 + 168, orange: 170 + 72 },
    { id: "PS4", gold: 250 + 237, orange: 238 + 196 },
  ]);
});

test("returns null, not a partial sum, when one level is unreadable", () => {
  for (const bad of ["", "N/A", "-1"]) {
    const [ps1] = parseGarages(edit(">123</td>", `>${bad}</td>`));
    assert.deepEqual(ps1, { id: "PS1", gold: 0, orange: null });
  }
});

test("returns null when a permit has no rows", () => {
  const [ps1] = parseGarages(edit("Gold Permit", "Other Permit"));
  assert.deepEqual(ps1, { id: "PS1", gold: null, orange: 277 });
});

test("returns null counts when a garage is missing", () => {
  const ps3 = parseGarages(edit('id="ps3"', 'id="gone"'))[1];
  assert.deepEqual(ps3, { id: "PS3", gold: null, orange: null });
});

test("throws when the page has no garage data", () => {
  assert.throws(() => parseGarages("<html><body>Maintenance</body></html>"));
  assert.throws(() => parseGarages(""));
});
