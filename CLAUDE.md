@AGENTS.md

# Development Workflow

1. The user provides the requirements; we agree on a rough plan together before coding.
2. Implement on a new branch, write tests and verify visually in the browser. Afterwards close the browser and stop the dev servers by port (`lsof -tiTCP:5173,3001,6006 -sTCP:LISTEN | xargs kill`).
3. Self-review the whole branch (see below) and fix every finding right away.
4. When the result is complete and all checks pass, push and open a pull request — no separate go needed.
5. The user reviews, approves and merges.

## Self-Review

Review the full branch diff (`git diff master...HEAD`) as if it were someone else's PR:

- **Scope:** Does every change serve the feature? Remove unrelated edits, debug output and leftovers.
- **Unused code:** No dead code, unused exports, imports, dependencies, files or CSS.
- **Consistency:** Is the implementation coherent in itself and with the existing codebase (naming, structure, patterns)? No duplicated logic.
- **Correctness:** Edge cases, error and empty states, loading states.
- **Tests:** Do the tests cover the new behavior, including edge cases? Do they fail without the change?
- **UI:** Is it consistent with the existing UI on desktop and mobile? No console errors.
- **Code style:** Readable without comments; remaining comments explain only a non-obvious "why".
- **Docs:** Are `CLAUDE.md`, READMEs and the PR description still accurate?

Summarize the self-review findings and what was fixed in the PR description.

# Tools

- **Dev server:** `vp run dev` starts the web app at http://localhost:5173 (strict port; if it is taken, a dev server is already running) and the API at http://localhost:3001. File attachments are stored in stash, which cl-dev serves at http://localhost:3000.
- **Storybook:** `vp run storybook` serves the UI components at http://localhost:6006.
- **API docs:** while `vp run dev` runs, http://localhost:3001/docs shows all API endpoints in a Swagger UI; `Authorize` logs in via Keycloak to try them out.
- **Playwright MCP:** drive the app in a browser to verify features and take screenshots (saved to `.playwright-mcp/`, gitignored).
- **Chrome DevTools MCP:** inspect console errors, network requests and performance.

# Code Style

- Code must be readable and understandable on its own: clear names, small focused functions, obvious control flow.
- Comments are the last resort. Only add one when the code cannot be made self-explanatory, e.g. to explain a non-obvious "why" (external constraints, workarounds). Never comment what the code already says.
- Indentation is 2 spaces everywhere (see `.editorconfig`).
- Only create a new component (in `packages/ui` or the app) when it adds real value, e.g. behavior or markup reused in several places. A few lines of shared styling are no reason for a component.

# UI Conventions

- **Load errors:** When content cannot be loaded, show `LoadError` (error illustration, title, description and a retry button) — also for a section within a page. Failed saves show an `ErrorMessage` above the submit button; invalid input shows the error of its `Field`.
- **Forms in drawers:** Use `FormDrawer` and report the form's values with `useUnsavedChanges`, so closing asks before it discards them. Mark fields that must be filled in with `required` on their `Field`.
- **Colors are semantic:** Deep Teal is for interactive and active elements, Royal Purple for highlights (e.g. AI hints), Forest Green for positive states (e.g. an applied job), Navy Blue for informational states (e.g. an ongoing interview process), Burgundy Red for destructive actions that cannot easily be undone, errors and negative outcomes (e.g. a declined offer), Teal Gray for neutral surfaces. Use the semantic tokens from `packages/ui/src/styles/tokens.css`, not palette colors directly.
- **Button labels:** Every button label, `aria-label` and tooltip starts with or contains a verb that names the action, e.g. "Nach oben scrollen" instead of "Nach oben", "Weitere Aktionen anzeigen" instead of "Weitere Aktionen".
- **Action wording:** The same action has the same wording everywhere; reuse the existing labels in `apps/web/src/i18n/`. Create: "Hinzufügen", title "X hinzufügen", toast "X hinzugefügt". Change: "Bearbeiten" opens the form, "Aktualisieren" submits it, title "X bearbeiten", toast "X aktualisiert". Permanently delete something stored: "Löschen", title "X löschen?", toast "X gelöscht". Take something out of a list or form: "X entfernen", without a dialog or toast. Dismiss: "Abbrechen".
- **Hints:** Messages on a colored surface that point to something use `Hint` from `packages/ui`; it has no border, and its tone follows the color semantics.
- **Button icons:** Primary buttons may have an icon; secondary buttons (`surface`, `secondary`) show only their label. Icon-only buttons are the exception.
- **Colored surfaces:** Elements on a colored surface (e.g. a button in an error box) use a different shade of the same palette, never gray.

# Git Workflow

## Branches

- Never commit to `master` directly; every change goes through a pull request.
- Branch names are short kebab-case descriptions of the content, e.g. `add-login-form`.
- Before creating a branch, check the name is free: `git ls-remote --heads origin <name>`. If it is taken, choose a more specific name.

## Commits

- Commit messages are in English.
- The subject starts with a capitalized verb in imperative mood (no trailing "s"): `Add setup`, `Fix date parsing` — not `Adds setup` or `Added setup`.
- Keep the subject short (≤ 72 characters), no trailing period. Add a body when the "why" is not obvious.

## GitHub

- Use `.claude/scripts/gh-bot` instead of `gh`; it authenticates as the `chrisalxlng-claude-bot` GitHub App.
- `git push` authenticates as the bot automatically via the credential helper in `.claude/settings.local.json`.
- CI (`.github/workflows/`) checks, tests and builds every PR and validates the PR title. After opening a PR, wait for `gh-bot pr checks <number> --watch` and fix failures.
- The bot cannot push changes under `.github/workflows/` (by design). Commit them and ask the user to push the branch; then open the PR.
- Never merge; the user reviews and merges.

## Pull Requests

- The PR title follows the commit message convention (it becomes the squash commit message).
- Assign the user and request their review: `--assignee chrisalxlng --reviewer chrisalxlng` (`.github/CODEOWNERS` requests it as well).
- Add a fitting label: `enhancement`, `bug`, `documentation`, `refactor`, `test`, `chore`, `ci`, `dependencies`.
- Add the milestone of the targeted version, if one exists (`gh-bot api repos/chrisalxlng/appligator/milestones`).
- The description contains a summary, a test plan and a "Self-review" section.

## Hooks

`.vite-hooks/commit-msg` enforces the commit convention, `.vite-hooks/pre-push` the branch naming. `.vite-hooks/post-checkout` and `.vite-hooks/post-merge` run `vp install` when `pnpm-lock.yaml` changes with a branch switch, pull or merge. Never bypass hooks with `--no-verify`; fix the cause instead.
