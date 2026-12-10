import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = resolve(frontendDir, "..");

function readPackageVersion(packageJsonPath) {
  if (!existsSync(packageJsonPath)) return null;
  try {
    const parsed = JSON.parse(readFileSync(packageJsonPath, "utf8"));
    return typeof parsed.version === "string" && parsed.version.length > 0
      ? parsed.version
      : null;
  } catch {
    return null;
  }
}

export function resolveBuildVersionInfo({
  frontendRoot = frontendDir,
  workspaceRoot = repoRoot,
  nodeVersion = process.version,
  env = process.env,
} = {}) {
  const appVersion = readPackageVersion(resolve(workspaceRoot, "package.json"));
  const frontendVersion = readPackageVersion(resolve(frontendRoot, "package.json"));
  const commitSha =
    typeof env.VERCEL_GIT_COMMIT_SHA === "string" && env.VERCEL_GIT_COMMIT_SHA.length > 0
      ? env.VERCEL_GIT_COMMIT_SHA.slice(0, 7)
      : null;

  return {
    appVersion,
    frontendVersion,
    nodeVersion,
    commitSha,
  };
}

export function formatBuildVersionLog(info) {
  const parts = [];
  if (info.appVersion) parts.push(`app=${info.appVersion}`);
  if (info.frontendVersion) parts.push(`frontend=${info.frontendVersion}`);
  if (info.nodeVersion) parts.push(`node=${info.nodeVersion}`);
  if (info.commitSha) parts.push(`commit=${info.commitSha}`);
  return `[build] ${parts.join(" ")}`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(formatBuildVersionLog(resolveBuildVersionInfo()));
}
