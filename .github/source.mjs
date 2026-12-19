import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const repo = "twlab/eg3";
const site = "https://epgg.github.io/eg3-build.json";

function api(path) {
  const data = execFileSync("gh", ["api", "repos/" + repo + "/" + path], { encoding: "utf8" });
  return JSON.parse(data);
}

async function deployed() {
  const response = await fetch(site, { cache: "no-store", signal: AbortSignal.timeout(20000) });
  if (response.status === 404) return null; // First deployment
  if (!response.ok) throw Error("Cannot read the live revision (HTTP " + response.status + ")");
  return (await response.json()).revision;
}

export async function selectRevision(event, read = api, current = deployed) {
  const sha = read("commits/main").sha;
  if (!/^[a-f0-9]{40}$/.test(sha)) throw Error("Invalid EG3 revision");
  if (event === "schedule" && sha === await current()) {
    console.log("The site already serves " + sha);
    return;
  }
  const { workflow_runs } = read("actions/workflows/ci.yml/runs?branch=main&event=push&head_sha=" + sha);
  const run = workflow_runs.find(r => r.head_sha === sha && r.head_branch === "main" &&
    r.event === "push" && r.head_repository?.full_name === repo);
  if (run?.status !== "completed" || run.conclusion !== "success") {
    const reason = "EG3 main " + sha + " has no successful push CI run.";
    if (event === "schedule") {
      console.log(reason + " Keeping the current site.");
      return;
    }
    throw Error(reason);
  }
  console.log("Building " + sha + " after CI run " + run.id);
  return sha;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const revision = await selectRevision(process.env.GITHUB_EVENT_NAME);
  if (revision) appendFileSync(process.env.GITHUB_OUTPUT, "revision=" + revision + "\n");
}
