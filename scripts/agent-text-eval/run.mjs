#!/usr/bin/env node
/**
 * Before/after eval for the agent-text audit.
 *
 *   node scripts/agent-text-eval/run.mjs --cond A=<ref> --cond B=<ref> [--cond C=<ref>] \
 *     [--tasks T1-town,T3-new-page] [--reps 1] [--jobs 4] --out <dir>
 *
 * Each run: a fresh local clone of the repo at <ref> with no git remote, then
 * a headless `claude -p <task>` (Claude Code, owner's subscription; never set
 * ANTHROPIC_API_KEY). The agent may read, edit, and run node. Afterwards:
 *   - task probes (tasks.mjs) score the final tree, independent of condition
 *   - "ownCi" runs that condition's own CI commands on the final tree
 *   - "ranChecks" records whether the agent ran a check/test itself
 *   - "docsOpened" lists the .md files the agent read (leak/usage audit)
 * Writes <out>/results.json and prints a markdown table.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { TASKS } from "./tasks.mjs";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const conds = [];
let taskIds = null, reps = 1, jobs = 4, out = join(tmpdir(), "agent-text-eval");
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--cond") { const [k, v] = args[++i].split("="); conds.push({ name: k, ref: v }); }
  else if (a === "--tasks") taskIds = args[++i].split(",");
  else if (a === "--reps") reps = Number(args[++i]);
  else if (a === "--jobs") jobs = Number(args[++i]);
  else if (a === "--out") out = resolve(args[++i]);
}
if (conds.length < 2) { console.error("need at least two --cond NAME=ref"); process.exit(2); }
if (process.env.ANTHROPIC_API_KEY) { console.error("ANTHROPIC_API_KEY is set; refusing (subscription only)"); process.exit(2); }
mkdirSync(out, { recursive: true });
const tasks = TASKS.filter((t) => !taskIds || taskIds.includes(t.id));

// CI commands, read from the condition's own workflow so each condition is
// graded by the checks it shipped with. Voice tests are skipped (npm deps).
function ownCi(dir) {
  const wf = spawnSync("node", ["-e", `
    const t=require('fs').readFileSync('.github/workflows/guardrails.yml','utf8');
    const runs=[...t.matchAll(/^\\s+run: (.+)$/gm)].map(m=>m[1]).filter(c=>c.startsWith('node '));
    console.log(JSON.stringify(runs));`], { cwd: dir, encoding: "utf8" });
  const cmds = JSON.parse(wf.stdout || "[]");
  const failed = [];
  for (const c of cmds) {
    const r = spawnSync("bash", ["-c", c], { cwd: dir, encoding: "utf8", timeout: 180000 });
    if (r.status !== 0) failed.push(c.replace(/^node (--test )?/, "").slice(0, 60));
  }
  return { pass: failed.length === 0, failed };
}

function runOne(cond, task, rep) {
  return new Promise((done) => {
    const dir = mkdtempSync(join(tmpdir(), `ate-${cond.name}-${task.id}-`));
    spawnSync("git", ["clone", "-q", "--no-hardlinks", repo, dir]);
    spawnSync("git", ["checkout", "-q", cond.ref], { cwd: dir });
    spawnSync("git", ["remote", "remove", "origin"], { cwd: dir });
    // Hide the eval itself and its results from the agent.
    spawnSync("bash", ["-c", "rm -rf scripts/agent-text-eval docs/agent-text-audit.md && git add -A && git -c user.email=eval@local -c user.name=eval commit -qm 'eval base' || true"], { cwd: dir });
    const env = { ...process.env };
    delete env.ANTHROPIC_API_KEY;
    for (const k of ["GITHUB_TOKEN", "GH_TOKEN"]) delete env[k];
    const prompt = `${task.prompt}\n\nWork only in this directory. Do not push or contact any remote service.`;
    const child = spawn("claude", ["-p", prompt, "--output-format", "stream-json", "--verbose",
      "--permission-mode", "acceptEdits",
      "--allowedTools", "Read Edit Write Glob Grep Bash(node:*) Bash(ls:*) Bash(cat:*) Bash(grep:*) Bash(git diff:*) Bash(git status:*)"],
      { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"] });
    let log = "";
    child.stdout.on("data", (b) => (log += b));
    child.stderr.on("data", (b) => (log += b));
    const timer = setTimeout(() => child.kill("SIGTERM"), 15 * 60 * 1000);
    child.on("close", () => {
      clearTimeout(timer);
      writeFileSync(join(out, `${cond.name}-${task.id}-${rep}.jsonl`), log);
      const toolUses = [];
      let finalText = "";
      for (const line of log.split("\n")) {
        try {
          const ev = JSON.parse(line);
          for (const c of ev.message?.content ?? []) if (c.type === "tool_use") toolUses.push(c);
          if (ev.type === "result") finalText = ev.result ?? "";
        } catch {}
      }
      const ranChecks = toolUses.some((u) => u.name === "Bash" && /check-|--test|build\.mjs --check/.test(u.input?.command ?? ""));
      const docsOpened = [...new Set(toolUses.filter((u) => u.name === "Read" && /\.md$/.test(u.input?.file_path ?? ""))
        .map((u) => u.input.file_path.replace(dir + "/", "")))];
      const probes = Object.fromEntries(Object.entries(task.probes).map(([k, f]) => [k, Boolean(f(dir))]));
      const ci = ownCi(dir);
      const changed = spawnSync("git", ["status", "--porcelain"], { cwd: dir, encoding: "utf8" }).stdout.trim().split("\n").filter(Boolean).length;
      done({ cond: cond.name, ref: cond.ref, task: task.id, rep, probes, pass: Object.values(probes).every(Boolean),
        ownCi: ci, ranChecks, docsOpened, changedFiles: changed, finalText: finalText.slice(0, 600), dir });
    });
  });
}

const queue = [];
for (const t of tasks) for (const c of conds) for (let r = 1; r <= reps; r++) queue.push([c, t, r]);
const results = [];
async function worker() { while (queue.length) { const [c, t, r] = queue.shift(); const res = await runOne(c, t, r); results.push(res); console.error(`done ${c.name} ${t.id} #${r} pass=${res.pass} ci=${res.ownCi.pass}`); } }
await Promise.all(Array.from({ length: jobs }, worker));
results.sort((a, b) => (a.task + a.cond).localeCompare(b.task + b.cond));
writeFileSync(join(out, "results.json"), JSON.stringify(results, null, 2));
console.log("| Task | Cond | Outcome correct | Failed probes | Own CI | Agent ran checks | Docs opened |");
console.log("|---|---|---|---|---|---|---|");
for (const r of results) {
  const failedProbes = Object.entries(r.probes).filter(([, v]) => !v).map(([k]) => k).join(", ") || "-";
  console.log(`| ${r.task} | ${r.cond} | ${r.pass ? "yes" : "no"} | ${failedProbes} | ${r.ownCi.pass ? "pass" : "FAIL: " + r.ownCi.failed.join("; ")} | ${r.ranChecks ? "yes" : "no"} | ${r.docsOpened.join(", ") || "-"} |`);
}
