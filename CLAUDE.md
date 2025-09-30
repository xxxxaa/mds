# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a documentation repository that contains system prompts, tools configurations, and agent specifications for various AI development platforms. The main content is located in `prompt/system-prompts-and-models-of-ai-tools/` which contains directories for different AI tools and platforms like Claude Code, Cursor, Devin AI, v0, Replit, and many others.

## Repository Structure

- **`prompt/system-prompts-and-models-of-ai-tools/`** - Main directory containing agent configurations
  - Each subdirectory represents a specific AI platform or tool
  - Contains `.txt` files with system prompts and `.json` files with tool configurations
  - Examples: `Claude Code/`, `Cursor Prompts/`, `Devin AI/`, `v0 Prompts and Tools/`
- **`AGENTS.md`** - Repository guidelines and contribution standards
- **Root level** - Contains repository metadata and configuration

## Development Commands

This is a documentation-first repository with no compilation or build steps required. However, for quality assurance:

### Linting and Validation
```bash
# Run markdown linting (if available)
npx markdownlint "prompt/**/*.md"

# Check for broken links in a specific directory
npx markdown-link-check README.md
```

### Content Verification
- Manually preview markdown files in your editor to ensure proper rendering
- Verify all links resolve and referenced assets exist
- Ensure sensitive tokens are properly redacted
- Check that indentation and formatting are preserved in code blocks

## Content Guidelines

### File Organization
- Use Title Case with spaces for directory names (matches upstream product names)
- Each agent directory should contain a concise `README.md` for orientation
- Place shared assets in `assets/` directory
- Use lowercase-with-hyphens for internal references (e.g., image names)

### Documentation Standards
- Write in clear, neutral English
- Use level-1 headings sparingly (usually one per file)
- Use level-2/3 headings for structure
- Prefer fenced code blocks for long prompts with appropriate language tags
- Stick to ASCII unless source material requires otherwise

### Content Requirements
- Include version context and usage notes for key tools
- Note any required environment variables
- Explicitly mark unverified behaviors for downstream testing
- Ensure prompts include necessary context for proper functionality

## Quality Assurance

Before submitting changes:
1. Run local markdown linting if available
2. Perform manual preview to confirm proper rendering
3. Verify all links resolve and assets exist
4. Check that sensitive information is redacted
5. Confirm code block formatting and indentation

## Git Workflow

- Follow Conventional Commits format where practical
- Keep commit summaries under 72 characters
- Expand context in commit body when needed
- Pull requests should outline scope and list modified directories
- Include screenshots only when visual assets change