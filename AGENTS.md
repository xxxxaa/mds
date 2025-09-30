# Repository Guidelines

## Project Structure & Module Organization
The repository centers on `prompt/system-prompts-and-models-of-ai-tools`, which holds a directory per agent or platform (for example `Devin AI`, `Cursor Prompts`, `Open Source prompts/Codex CLI`). Each agent folder keeps its Markdown briefs, prompt variants, and any supporting snippets. Shared visual assets live under `assets/`, while cross-cutting references (such as `v0 Prompts and Tools`) collect umbrella content you can link instead of duplicating material. When adding a new agent, mirror the existing Title Case directory pattern and include a concise `README.md` that orients readers.

## Build, Test, and Development Commands
The project is documentation-first and does not require compilation. Before opening a pull request, run any local Markdown linting you have available, for example `npx markdownlint "prompt/**/*.md"`, and perform a quick manual preview in your editor to confirm heading levels and tables render correctly.

## Coding Style & Naming Conventions
Write in clear, neutral English, using level-1 headings sparingly (usually one per file) and level-2/3 headings for structure. Prefer fenced code blocks for long prompts, tag them with the intended language (` ```json` or ` ```text`). Stick to ASCII unless the source material requires otherwise. File names use Title Case with spaces to match upstream products; internal anchors (like image names) should be lowercase with hyphens (e.g., `assets/deepwiki-badge.png`).

## Testing Guidelines
No automated suite exists, so rely on self-review. Confirm that every link resolves, referenced assets exist, and sensitive tokens are redacted. Optionally run `npx markdown-link-check README.md` inside the touched directory to catch broken URLs. When updating large prompt dumps, spot-check diff snippets to ensure indentation and bullet nesting survived any copy/paste.

## Commit & Pull Request Guidelines
With no established history, follow Conventional Commits where practical (`feat: add manus escalation instructions`). Keep summaries under 72 characters and expand context in the body when needed. Pull requests should outline the scope, list new or modified directories, and mention any upstream sources. Include screenshots only when visual assets change. Draft PRs are welcome for early feedback; mark them ready once linting and content checks pass.

## Agent Content Checklist
Before submitting, verify the prompt includes version context, usage notes for key tools, and any required environment variables. Note unverified behaviours explicitly so downstream users can test safely.
