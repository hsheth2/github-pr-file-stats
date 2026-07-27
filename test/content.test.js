const test = require("node:test");
const assert = require("node:assert/strict");

const {
  isFilesChangedPath,
  parseLineChanges,
  readLineChanges,
} = require("../content.js");

test("recognizes the classic and new pull request diff routes", () => {
  assert.equal(isFilesChangedPath("/owner/repo/pull/123/files"), true);
  assert.equal(isFilesChangedPath("/owner/repo/pull/123/changes"), true);
  assert.equal(
    isFilesChangedPath("/owner/repo/pull/123/changes/deadbeef"),
    true,
  );
  assert.equal(isFilesChangedPath("/owner/repo/pull/123"), false);
  assert.equal(isFilesChangedPath("/owner/repo/commit/deadbeef"), false);
});

test("parses GitHub's accessible diff-stat label", () => {
  assert.deepEqual(
    parseLineChanges("Lines changed: 1,234 additions & 56 deletions"),
    { additions: 1234, deletions: 56 },
  );
  assert.deepEqual(
    parseLineChanges("Lines changed: 1 addition & 1 deletion"),
    { additions: 1, deletions: 1 },
  );
  assert.deepEqual(parseLineChanges("9 additions and 2 deletions"), {
    additions: 9,
    deletions: 2,
  });
  assert.equal(parseLineChanges("File renamed without changes."), null);
});

test("prefers the accessible label from a diff root", () => {
  const diffRoot = {
    querySelectorAll(selector) {
      assert.equal(selector, "span.sr-only");
      return [
        { textContent: "Copy file name to clipboard" },
        { textContent: "Lines changed: 7 additions & 6 deletions" },
      ];
    },
  };

  assert.deepEqual(readLineChanges(diffRoot), {
    additions: 7,
    deletions: 6,
  });
});

test("falls back to the visible signed counts", () => {
  const header = {
    querySelectorAll(selector) {
      assert.equal(selector, 'span[aria-hidden="true"]');
      return [{ textContent: "+73" }, { textContent: "-1,508" }];
    },
  };
  const diffRoot = {
    querySelectorAll() {
      return [];
    },
    querySelector(selector) {
      assert.equal(selector, "[data-diff-header-wrapper]");
      return header;
    },
  };

  assert.deepEqual(readLineChanges(diffRoot), {
    additions: 73,
    deletions: 1508,
  });
});
