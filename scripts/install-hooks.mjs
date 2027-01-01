// Installs scripts/pre-commit as this clone's Git pre-commit hook. Runs on `npm install`.
// It goes in .git/hooks, next to Git LFS's hooks, instead of moving Git to another hooks folder.
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

let dir;
try {
    dir = execSync("git rev-parse --git-path hooks", { encoding: "utf8" }).trim();
} catch {
    process.exit(0); // not a Git checkout
}
const hook = path.join(dir, "pre-commit");
const body = '#!/bin/sh\nexec "$(git rev-parse --show-toplevel)/scripts/pre-commit" "$@"\n';
if (existsSync(hook) && readFileSync(hook, "utf8") !== body) {
    console.warn(`${hook} already exists; not replacing it. Run scripts/pre-commit from it to use the site's checks.`);
    process.exit(0);
}
writeFileSync(hook, body, { mode: 0o755 });
