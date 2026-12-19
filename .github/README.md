# WashU Epigenome Browser documentation

The [public guide](https://epgg.github.io/) is built from [twlab/eg3/docs](https://github.com/twlab/eg3/tree/main/docs). Make content changes there. The older HTML files on this branch are retained for emergency recovery.

## How publication works

1. [Publish EG3 documentation](https://github.com/epgg/epgg.github.io/actions/workflows/eg3-docs.yml) checks the head of `twlab/eg3` main at 23 minutes past each hour, UTC. GitHub can delay scheduled runs. An unchanged [live revision](https://epgg.github.io/eg3-build.json) skips the build.
2. A successful [EG3 CI](https://github.com/twlab/eg3/actions/workflows/ci.yml) push run must match the exact commit. If CI is pending or unsuccessful, the current site stays live.
3. A read-only job checks out that commit, installs the locked dependencies, builds with `yarn workspace eg3-docs build:site` and checks the public downloads. The guide verifies the pinned npm release before creating the JavaScript ZIP.
4. Only a scheduled or manual run on `master` can publish. A separate job checks that EG3 main has not moved and uses GitHub Pages to deploy the verified artifact. The job receives only the Pages and identity permissions it needs. No personal token or SSH key is stored. PRs run the checks without publishing.

This workflow updates documentation only. The browser, npm package, AWS settings and genome catalog have separate release processes.

## Publish immediately or investigate a failure

Open the workflow, select **Run workflow**, choose `master` and start it. A manual run checks CI and can rebuild an unchanged revision. Confirm the published revision and try the [gene panel](https://epgg.github.io/downloads/embed/index.html). The [source guide](https://github.com/twlab/eg3/blob/main/docs/README.md) explains how to reproduce a build.

If scheduled runs stop, check the Actions tab. GitHub can [disable a public repository's scheduled workflow after 60 days of inactivity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). Choose **Enable workflow** and run it manually to catch up. Keep the Pages source set to **GitHub Actions** and the `github-pages` environment limited to `master`.

If a content change needs to be undone, revert it in `twlab/eg3`, wait for CI and rerun the workflow. For an emergency return to the pre-automation site, disable the workflow and change **Settings → Pages** to **Deploy from a branch**, `master`, `/(root)`. That older site predates the embedding guide. Restore **GitHub Actions** and rerun the workflow after fixing the issue.
