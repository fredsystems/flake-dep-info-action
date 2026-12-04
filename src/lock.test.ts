import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { type Lock, resolveDep } from "./lock.ts";

const fixturePath = fileURLToPath(
  new URL("../__fixtures__/lock.json", import.meta.url),
);
const lock: Lock = JSON.parse(readFileSync(fixturePath, { encoding: "utf8" }));

test("resolves a direct root input", () => {
  const dep = resolveDep(lock, "precommit-base", 8);
  assert.equal(dep.owner, "fredsystems");
  assert.equal(dep.repo, "pre-commit-checks");
  assert.equal(dep.rev, "fedcba0987654321fedcba0987654321fedcba09");
});

test("resolves an input renamed through root inputs", () => {
  const dep = resolveDep(lock, "nixpkgs", 8);
  assert.equal(dep.owner, "NixOS");
  assert.equal(dep.repo, "nixpkgs");
  assert.equal(dep.rev, "1234567890abcdef1234567890abcdef12345678");
});

test("falls back to the raw input name when root has no inputs map", () => {
  const noInputsLock: Lock = JSON.parse(
    JSON.stringify({
      nodes: {
        root: {},
        "some-dep": {
          locked: {
            lastModified: 1700000002,
            narHash: "sha256-cccc",
            owner: "someowner",
            repo: "somerepo",
            rev: "abcdefabcdefabcdefabcdefabcdefabcdefabcd",
            type: "github",
          },
          original: {
            owner: "someowner",
            repo: "somerepo",
            type: "github",
          },
        },
      },
      root: "root",
      version: 7,
    }),
  );

  const dep = resolveDep(noInputsLock, "some-dep", 8);
  assert.equal(dep.owner, "someowner");
  assert.equal(dep.repo, "somerepo");
});

test("honours the configured short-rev length", () => {
  const dep = resolveDep(lock, "nixpkgs", 4);
  assert.equal(dep.shortRev, "1234");
});

test("throws for an input missing from root inputs", () => {
  assert.throws(() => resolveDep(lock, "does-not-exist", 8));
});
