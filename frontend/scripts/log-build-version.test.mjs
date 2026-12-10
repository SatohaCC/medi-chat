import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { formatBuildVersionLog, resolveBuildVersionInfo } from "./log-build-version.mjs";

test("resolveBuildVersionInfo reads package versions, node version, and Vercel commit", () => {
  const root = mkdtempSync(join(tmpdir(), "medi-chat-build-ver-"));
  const appDir = mkdtempSync(join(root, "app-"));
  const feDir = mkdtempSync(join(root, "fe-"));
  try {
    writeFileSync(join(appDir, "package.json"), JSON.stringify({ version: "0.2.0" }));
    writeFileSync(join(feDir, "package.json"), JSON.stringify({ version: "0.1.0" }));

    const info = resolveBuildVersionInfo({
      workspaceRoot: appDir,
      frontendRoot: feDir,
      nodeVersion: "v24.0.0",
      env: { VERCEL_GIT_COMMIT_SHA: "1234567890abcdef" },
    });

    assert.deepEqual(info, {
      appVersion: "0.2.0",
      frontendVersion: "0.1.0",
      nodeVersion: "v24.0.0",
      commitSha: "1234567",
    });
    assert.equal(
      formatBuildVersionLog(info),
      "[build] app=0.2.0 frontend=0.1.0 node=v24.0.0 commit=1234567",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("resolveBuildVersionInfo omits missing package.json or commit without failing", () => {
  const missingDir = join(tmpdir(), "medi-chat-nonexistent-dir-12345");
  const info = resolveBuildVersionInfo({
    workspaceRoot: missingDir,
    frontendRoot: missingDir,
    nodeVersion: "v24.1.0",
    env: {},
  });

  assert.deepEqual(info, {
    appVersion: null,
    frontendVersion: null,
    nodeVersion: "v24.1.0",
    commitSha: null,
  });
  assert.equal(formatBuildVersionLog(info), "[build] node=v24.1.0");
});
