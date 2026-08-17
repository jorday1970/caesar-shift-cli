import test from "node:test";
import assert from "node:assert/strict";

import { detectAlphabet, normalizeShift, shiftText } from "../src/caesar.ts";

test("shifts latin letters and keeps punctuation", () => {
  assert.equal(shiftText("Hello, World!", { shift: 3 }), "Khoor, Zruog!");
});

test("decode reverses encode", () => {
  const encoded = shiftText("attack at dawn", { shift: 5 });
  assert.equal(shiftText(encoded, { shift: 5, decode: true }), "attack at dawn");
});

test("detects greek input", () => {
  assert.equal(detectAlphabet("καλημερα").name, "greek");
  assert.equal(shiftText("αβγ", { shift: 1 }), "βγδ");
});

test("wraps negative shifts", () => {
  assert.equal(normalizeShift(-4, 26), 22);
  assert.equal(shiftText("abc", { shift: -4 }), "wxy");
});

test("rejects fractional shifts", () => {
  assert.throws(() => normalizeShift(1.5, 26), TypeError);
});
