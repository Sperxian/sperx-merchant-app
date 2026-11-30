---
name: sperx-merchant-release
description: 'Prepare and publish a Sperx Merchant App release. Use for merchant app release preparation, release versioning, validating develop, committing package.json version updates, and opening a develop-to-main pull request.'
argument-hint: 'Optional proposed release version (must still be confirmed)'
user-invocable: true
---

# Sperx Merchant App Release

## Procedure

1. **Check repository state.**
   - Inspect the current branch and worktree before changing anything.
   - Check out `develop`. Preserve unrelated work; do not discard or overwrite user changes. If switching branches would conflict with local changes, stop and ask how to proceed.
   - Fetch and fast-forward `develop` from its upstream when possible. Do not create a release from a stale branch or resolve branch divergence by force.
2. **Validate stability.**
   - Run `npm run lint` because this repository defines it in `package.json`.
   - Run `npm run build` from the repository root.
   - Stop release preparation on any validation failure and report the output.
   - Do not deploy as part of this workflow.
3. **Choose and confirm the release version.**
   - Use `yy.mm` for the first release of a month; subsequent releases append a one-based sequence, such as `26.11.1`, `26.11.2`. For example, the first January 2027 release is `27.01`.
   - Determine the next version from existing release tags/branches and the current package version for the current year and month. Do not reuse a released version. If history is unavailable or ambiguous, explain the uncertainty and ask.
   - Always ask the user to confirm the exact proposed version before changing `package.json`. Do not commit or open a PR until the user confirms.
4. **Commit the version update.**
   - Update only the `version` field in `package.json` to the confirmed version.
   - Re-run `npm run build`, inspect the diff, and commit the change with a clear message such as `Update release to <version>`. Do not include unrelated files in the commit.
   - Include the repository-required Copilot co-author trailer in the commit message.
5. **Open the release pull request.**
   - Create a pull request with base `main`, head `develop`, and exact title `Release <version>`.
   - If the authenticated GitHub integration or credentials do not allow PR creation, ask the user to authenticate; do not claim the PR exists.
   - Return the created PR link only after verifying the PR is available.
