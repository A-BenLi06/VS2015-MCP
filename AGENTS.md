# Agent workflow

- Treat this repository as a git-tracked workspace.
- After every completed file modification, run `git status --short`, stage only the files changed for that modification, and create a git commit before starting the next modification.
- Keep commits focused and use concise commit messages that describe the completed change.
- Do not rewrite, squash, reset, or amend commits unless the user explicitly asks for it.
- Tests are optional. For routine changes, prefer a diff review or a small static check. Report any checks actually run.
- Run full suites, integration tests, profiling, and the GitHub Actions "Unit tests" matrix only on explicit request. Use Actions > Unit tests > Run workflow for the matrix.
- Never start or resume a Windows 11 VM unless the user explicitly requests Windows 11 VM work. Do not start other VMs, emulators, IDEs, or browsers for routine validation. Leave existing user sessions alone and release test resources you started when finished unless asked to keep them running.
- After each commit, automatically push the current branch to its configured upstream with `git push`. When creating a new branch, publish it with `git push --set-upstream <remote> <branch>` so subsequent commits push to that remote automatically. Never force-push; if pushing is rejected, inspect the remote state and resolve without rewriting remote history.
