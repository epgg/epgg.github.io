import { test } from "node:test";
import assert from "node:assert/strict";
import { selectRevision } from "./source.mjs";

const sha = "a".repeat(40);
const passed = {
  id: 1, event: "push", head_branch: "main", head_sha: sha,
  head_repository: { full_name: "twlab/eg3" }, status: "completed", conclusion: "success",
};
const api = (...runs) => path => path === "commits/main" ? { sha } : { workflow_runs: runs };

test("publish a verified revision once, allow a manual rebuild", async () => {
  assert.equal(await selectRevision("schedule", api(passed), () => null), sha);
  assert.equal(await selectRevision("schedule", api(passed), () => sha), undefined);
  assert.equal(await selectRevision("workflow_dispatch", api(passed), () => sha), sha);
});

test("never select an unverified, pending, failed or unrelated build", async () => {
  for (const change of [
    { head_sha: "b".repeat(40) }, { head_branch: "feature" }, { head_repository: null },
    { event: "pull_request" }, { status: "in_progress" }, { conclusion: "failure" },
  ]) {
    const read = api({ ...passed, ...change });
    assert.equal(await selectRevision("schedule", read, () => null), undefined);
    await assert.rejects(selectRevision("workflow_dispatch", read));
  }
  await assert.rejects(selectRevision("pull_request", api()));
  await assert.rejects(selectRevision("schedule", () => ({ sha: "invalid" })));
});
