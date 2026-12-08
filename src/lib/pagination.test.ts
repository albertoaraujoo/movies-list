import assert from "node:assert/strict";
import { test } from "node:test";
import { getVisiblePages } from "./pagination.ts";

test("lists every page when the list is short", () => {
  assert.deepEqual(getVisiblePages(1, 3), [1, 2, 3]);
});

test("returns nothing for an empty list", () => {
  assert.deepEqual(getVisiblePages(1, 0), []);
});

test("keeps the current page and collapses the middle of a long list", () => {
  assert.deepEqual(getVisiblePages(5, 12), [1, "ellipsis", 4, 5, 6, "ellipsis", 12]);
});

test("does not add a leading ellipsis on the second page", () => {
  assert.deepEqual(getVisiblePages(2, 10), [1, 2, 3, "ellipsis", 10]);
});
