# Ruler: Centralise Your AI Coding Assistant Instructions

<table style="width:100%">
  <tr>
    <td style="vertical-align: top;">
      <p>
        <a href="https://github.com/intellectronica/ruler/actions/workflows/ci.yml"><img src="https://github.com/intellectronica/ruler/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
        <a href="https://www.npmjs.com/package/@intellectronica/ruler"><img src="https://badge.fury.io/js/%40intellectronica%2Fruler.svg" alt="npm version"></a>
        <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT">
      </p>
      <ul>
        <li><strong>GitHub</strong>: <a href="https://github.com/intellectronica/ruler">intellectronica/ruler</a></li>
        <li><strong>NPM</strong>: <a href="https://www.npmjs.com/package/@intellectronica/ruler">@intellectronica/ruler</a></li>
      </ul>
      <hr />
      <p>
        <em>Animation by <a href="https://isaacflath.com/">Isaac Flath</a> of <strong><a href="https://elite-ai-assisted-coding.dev/">Elite AI-Assisted Coding</a></strong></em> ➡︎
      </p>
    </td>
    <td style="vertical-align: top; width:33%;">
      <img src="https://raw.githubusercontent.com/intellectronica/ruler/main/img/ruler-short.gif" alt="Ruler demo" style="width:300px; height:auto; display:block;" />
    </td>
  </tr>
</table>

---

> **Beta Research Preview**
>
> - Please test this version carefully in your environment
> - Report issues at https://github.com/intellectronica/ruler/issues

## Why Ruler?

Managing instructions across multiple AI coding tools becomes complex as your team grows. Different agents (GitHub Copilot, Claude, Cursor, Aider, etc.) require their own configuration files, leading to:

- **Inconsistent guidance** across AI tools
- **Duplicated effort** maintaining multiple config files
- **Context drift** as project requirements evolve
- **Onboarding friction** for new AI tools
- **Complex project structures** requiring context-specific instructions for different components

Ruler solves this by providing a **single source of truth** for all your AI agent instructions, automatically distributing them to the right configuration files. With support for **nested rule loading**, Ruler can handle complex project structures with context-specific instructions for different components.

## Core Features

- **Centralised Rule Management**: Store all AI instructions in a dedicated `.ruler/` directory using Markdown files
- **Nested Rule Loading**: Support complex project structures with multiple `.ruler/` directories for context-specific instructions
- **Automatic Distribution**: Ruler applies these rules to configuration files of supported AI agents
- **Targeted Agent Configuration**: Fine-tune which agents are affected and their specific output paths via `ruler.toml`
- **MCP Server Propagation**: Manage and distribute Model Context Protocol (MCP) server settings
- **Skills Support (Experimental)**: Distribute reusable skills from `.ruler/skills/` to native agent skills directories
- **Subagents Support (Experimental)**: Propagate named subagent definitions from `.ruler/agents/` to supported agents
- **`.gitignore` Automation**: Keeps generated agent config files out of version control automatically
- **Safe Revert**: Restore pre-existing configuration files from backups or remove Ruler-generated files with `ruler revert`
- **Simple CLI**: Easy-to-use commands for initialising, applying, and reverting configurations

## Supported AI Agents

| Agent                  | Identifier     | Rules File(s)                                  | MCP Configuration / Notes                                                     | Skills Support / Location | Subagents Support / Location |
| ---------------------- | -------------- | ---------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------- | ---------------------------- |
| AgentsMd               | `agentsmd`     | `AGENTS.md`                                    | (pseudo-agent ensuring root `AGENTS.md` exists)                               | -                         | -                            |
| GitHub Copilot         | `copilot`      | `AGENTS.md`                                    | `.mcp.json`                                                                   | `.github/skills/`         | `.github/agents/`            |
| Claude Code            | `claude`       | `CLAUDE.md`                                    | `.mcp.json`                                                                   | `.claude/skills/`         | `.claude/agents/`            |
| CodeBuddy              | `codebuddy`    | `CODEBUDDY.md`                                 | `.mcp.json`                                                                   | `.codebuddy/skills/`      | `.codebuddy/agents/`         |
| OpenAI Codex CLI       | `codex`        | `AGENTS.md`                                    | `.codex/config.toml`                                                          | `.agents/skills/`         | `.codex/agents/` (`.toml`)   |
| Pi Coding Agent        | `pi`           | `AGENTS.md`                                    | -                                                                             | `.pi/skills/`             | -                            |
| Jules                  | `jules`        | `AGENTS.md`                                    | -                                                                             | -                         | -                            |
| Cursor                 | `cursor`       | `AGENTS.md`                                    | `.cursor/mcp.json`                                                            | `.cursor/skills/`         | `.cursor/agents/`            |
| Windsurf               | `windsurf`     | `AGENTS.md`                                    | `.windsurf/mcp_config.json`                                                   | `.windsurf/skills/`       | -                            |
| Cline                  | `cline`        | `.clinerules`                                  | -                                                                             | -                         | -                            |
| Crush                  | `crush`        | `CRUSH.md`                                     | `.crush.json` (internal-only MCP path; see note below)                        | -                         | -                            |
| Amp                    | `amp`          | `AGENTS.md`                                    | -                                                                             | `.agents/skills/`         | -                            |
| Antigravity            | `antigravity`  | `.agent/rules/ruler.md`                        | -                                                                             | `.agent/skills/`          | -                            |
| Amazon Q CLI           | `amazonqcli`   | `.amazonq/rules/ruler_q_rules.md`              | `.amazonq/mcp.json` (internal-only MCP path; see note below)                  | -                         | -                            |
| Aider                  | `aider`        | `AGENTS.md`, `.aider.conf.yml`                 | `.mcp.json`                                                                   | -                         | -                            |
| Firebase Studio        | `firebase`     | `.idx/airules.md`                              | `.idx/mcp.json` (stdio-only; remote rewritten via `npx -y mcp-remote@latest`) | -                         | -                            |
| Open Hands             | `openhands`    | `.openhands/microagents/repo.md`               | `config.toml`                                                                 | -                         | -                            |
| Gemini CLI             | `gemini-cli`   | `AGENTS.md`                                    | `.gemini/settings.json` (always written as `contextFileName` sidecar)         | `.gemini/skills/`         | -                            |
| Junie                  | `junie`        | `.junie/guidelines.md`                         | `.junie/mcp/mcp.json`                                                         | `.junie/skills/`          | -                            |
| AugmentCode            | `augmentcode`  | `.augment/rules/ruler_augment_instructions.md` | -                                                                             | -                         | -                            |
| Kilo Code              | `kilocode`     | `AGENTS.md`                                    | `.kilocode/mcp.json`                                                          | `.claude/skills/`         | -                            |
| OpenCode               | `opencode`     | `AGENTS.md`                                    | `opencode.json`                                                               | `.opencode/skills/`       | `.opencode/agents/`          |
| Goose                  | `goose`        | `.goosehints`                                  | -                                                                             | `.agents/skills/`         | -                            |
| Qwen Code              | `qwen`         | `AGENTS.md`                                    | `.qwen/settings.json` (always written as `contextFileName` sidecar)           | -                         | -                            |
| RooCode                | `roo`          | `AGENTS.md`                                    | `.roo/mcp.json` (internal-only MCP path; see note below)                      | `.roo/skills/`            | -                            |
| Zed                    | `zed`          | `AGENTS.md`                                    | `.zed/settings.json` (project root, never $HOME)                              | `.agents/skills/`         | -                            |
| Trae AI                | `trae`         | `.trae/rules/project_rules.md`                 | -                                                                             | -                         | -                            |
| Warp                   | `warp`         | `WARP.md`                                      | -                                                                             | -                         | -                            |
| Kiro                   | `kiro`         | `.kiro/steering/ruler_kiro_instructions.md`    | `.kiro/settings/mcp.json`                                                     | `.kiro/skills/`           | -                            |
| Firebender             | `firebender`   | `firebender.json`                              | `firebender.json` (rules and MCP in same file)                                | -                         | -                            |
| Factory Droid          | `factory`      | `AGENTS.md`                                    | `.factory/mcp.json`                                                           | `.factory/skills/`        | -                            |
| Mistral (Mistral Vibe) | `mistral`      | `AGENTS.md`                                    | `.vibe/config.toml` (internal-only MCP path; see note below)                  | `.vibe/skills/`           | -                            |
| JetBrains AI Assistant | `jetbrains-ai` | `.aiassistant/rules/AGENTS.md`                 | -                                                                             | -                         | -                            |

Use the identifier in `default_agents` and with `--agents` (for example,
`default_agents = ["claude", "opencode", "qwen"]`). Selectors match exact
identifiers case-insensitively first, then fall back to case-insensitive
substring matching against the agent's display name. Note that `agentsmd` has
display name `AgentsMd` (so `"agents.md"` will not match) and `mistral` has
display name `Mistral` (so `"mistral vibe"` and `"vibe"` will not match).

**Agent-specific notes:**

- **Firebase Studio (`firebase`)**: supports stdio MCP only (`supportsMcpRemote() === false`). Remote MCP servers are rewritten to stdio via `npx -y mcp-remote@latest <url>` with `--header` arguments and `type` stripped.
- **Gemini CLI (`gemini-cli`) & Qwen Code (`qwen`)**: `.gemini/settings.json` and `.qwen/settings.json` are always written as `contextFileName` sidecars even when MCP is disabled or no MCP servers are configured.
- **Internal-only MCP paths (`crush`, `amazonqcli`, `mistral`, `roo`)**: `.crush.json`, `.amazonq/mcp.json`, `.vibe/config.toml`, and `.roo/mcp.json` are currently not added to `.gitignore` automatically unless `output_path_config` is explicitly set in `ruler.toml`.

## Getting Started

### Installation

Requires Node.js `^20.19.0 || ^22.12.0 || >=23`.

**Global Installation (Recommended for CLI use):**

```bash
npm install -g @intellectronica/ruler
```

**Using `npx` (for one-off commands):**

```bash
npx @intellectronica/ruler apply
```

### Project Initialisation

1. Navigate to your project's root directory (or pass `--project-root <path>`, which defaults to the current working directory and is ignored when `--global` is set)
2. Run `ruler init` (local `init` refuses to run inside an existing `.ruler/` directory)
3. This creates:

- `.ruler/` directory
- `.ruler/AGENTS.md`: The primary starter Markdown file for your rules (created even if legacy `.ruler/instructions.md` already exists, in which case `AGENTS.md` takes precedence)
- `.ruler/ruler.toml`: The main configuration file for Ruler (contains commented-out `[mcp_servers.example_stdio]` and `[mcp_servers.example_remote]` templates; legacy `.ruler/mcp.json` is no longer scaffolded)
- (Optional legacy fallback) If you previously used `.ruler/instructions.md`, it is still respected when `AGENTS.md` is absent. (The prior runtime warning was removed.)

Additionally, you can create a global configuration to use when no local `.ruler/` directory is found:

```bash
ruler init --global
```

The global configuration will be created at `$XDG_CONFIG_HOME/ruler` (default: `~/.config/ruler`).

## Core Concepts

### The `.ruler/` Directory

This is your central hub for all AI agent instructions:

- **Primary File Order & Precedence**:
  1. A repository root `AGENTS.md` (outside `.ruler/`) if present (highest precedence, prepended; skipped when it is Ruler-generated and `.ruler/` contains rule files or an excluded `.ruler/agents/` directory, and not prepended when using global `$XDG_CONFIG_HOME/ruler`)
  2. `.ruler/AGENTS.md` (new default starter file)
  3. Legacy `.ruler/instructions.md` (used as the primary file only if `.ruler/AGENTS.md` is absent; no longer emits a deprecation warning)
  4. Remaining discovered `.md` files under `.ruler/` (and subdirectories) in sorted order, including `instructions.md` when both top-level files exist
- **Rule Files (`*.md`)**: Discovered recursively from `.ruler/` or `$XDG_CONFIG_HOME/ruler` and concatenated in the order above, with the following exclusions:
  - `.ruler/skills/` is always skipped; `.ruler/agents/` is skipped unless `[agents] include_in_rules = true`
  - Configured `.md` output paths (`output_path`, `output_path_instructions`, `output_path_config`) are excluded
  - Symlinks resolving outside `.ruler/` (or a root `AGENTS.md` symlink resolving outside the repository root) are skipped
- **Concatenation Marker**: Each file's content is prepended with `<!-- Source: <relative_path_to_md_file> -->` relative to the project root (the parent of `.ruler/`, e.g. `<!-- Source: .ruler/AGENTS.md -->` or `<!-- Source: AGENTS.md -->`, or `ruler/AGENTS.md` for global XDG config). `AGENTS.md`-based outputs also prepend `<!-- Generated by Ruler -->`.
- **`ruler.toml`**: Master configuration for Ruler's behavior, agent selection, output paths, and MCP server settings
- **`mcp.json`**: (Legacy, deprecated) Shared MCP server settings - no longer scaffolded but still supported for backward compatibility

This ordering lets you keep a short, high-impact root `AGENTS.md` (e.g. executive project summary) while housing detailed guidance inside `.ruler/`.

### Nested Rule Loading

Ruler supports **nested rule loading** with the `--nested` flag (or `nested = true` in `ruler.toml`), enabling context-specific instructions for different parts of your project:

```
project/
├── .ruler/           # Global project rules
│   ├── AGENTS.md
│   └── coding_style.md
├── src/
│   └── .ruler/       # Component-specific rules
│       └── api_guidelines.md
├── tests/
│   └── .ruler/       # Test-specific rules
│       └── testing_conventions.md
└── docs/
    └── .ruler/       # Documentation rules
        └── writing_style.md
```

**How it works:**

- Discover all `.ruler/` directories in the project hierarchy:
  - Skips dot-directories (other than `.ruler`) and default build/fixture directories (`__fixtures__`, `__generated__`, `build`, `coverage`, `dist`, `fixtures`, `generated`, `node_modules`, `temp`, `tmp`).
  - Stops at nested `.git` boundaries (both `.git/` directories and `gitdir:` files, including linked worktrees and submodules).
- Process discovered `.ruler/` directories **deepest-first** and **independently**: each directory's rules and MCP configuration are applied to its own parent directory without merging rules or MCP servers from parent `.ruler/` directories.
- Decide whether nested mode is enabled using the following precedence:
  1. `ruler apply --nested` (or `--no-nested`) takes top priority
  2. `nested = true` in `ruler.toml`
  3. Default to disabled when neither option is provided
- When a run is nested, downstream configs are forced to keep `nested = true`. If a child config attempts to disable it, Ruler keeps nested processing active and emits a warning in the logs.
- **Scoping details**:
  - `--local-only` does not disable nested `.ruler/` discovery; it only disables fallback to global `$XDG_CONFIG_HOME/ruler/ruler.toml` when a nested `.ruler/` lacks its own `ruler.toml`.
  - `[gitignore]` (`enabled` / `local`) is taken from the root config and writes normalized paths to the root ignore file.
  - `backup` precedence is `CLI > child config > root config > true`.
  - `skills` and `subagents` run per nested directory using each directory's own settings.

> [!CAUTION]
> Nested mode is experimental and may change in future releases. The CLI logs `"Nested mode is experimental and may change in future releases."` to stderr on every nested `apply` or `revert` run.

**Perfect for:**

- Monorepos with multiple services
- Projects with distinct components (frontend/backend)
- Teams needing different instructions for different areas
- Complex codebases with varying standards

### Best Practices for Rule Files

**Granularity**: Break down complex instructions into focused `.md` files:

- `coding_style.md`
- `api_conventions.md`
- `project_architecture.md`
- `security_guidelines.md`

**Example rule file (`.ruler/python_guidelines.md`):**

```markdown
# Python Project Guidelines

## General Style

- Follow PEP 8 for all Python code
- Use type hints for all function signatures and complex variables
- Keep functions short and focused on a single task

## Error Handling

- Use specific exception types rather than generic `Exception`
- Log errors effectively with context

## Security

- Always validate and sanitize user input
- Be mindful of potential injection vulnerabilities
```

## Usage: The `apply` Command

### Primary Command

```bash
ruler apply [options]
```

The `apply` command searches upward from `--project-root` (default: current directory) for the nearest `.ruler/` directory. If no local `.ruler/` directory is found, it falls back to `$XDG_CONFIG_HOME/ruler`.

### Options

| Option                         | Description                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `--project-root <path>`        | Project root path (default: current directory).                                                                   |
| `--agents <agent1,agent2,...>` | Comma-separated agent selectors (see supported list above; matches exact identifiers or display-name substrings). |
| `--config <path>`              | Custom `ruler.toml` path.                                                                                         |
| `--mcp` / `--with-mcp`         | Enable applying MCP server configurations (default: true).                                                        |
| `--no-mcp`                     | Disable applying MCP server configurations.                                                                       |
| `--mcp-overwrite`              | Overwrite native MCP config instead of merging.                                                                   |
| `--gitignore`                  | Enable automatic `.gitignore` updates (default: true).                                                            |
| `--no-gitignore`               | Disable automatic `.gitignore` updates.                                                                           |
| `--gitignore-local`            | Write managed ignore entries to `.git/info/exclude` instead.                                                      |
| `--no-gitignore-local`         | Write managed ignore entries to `.gitignore` instead of `.git/info/exclude`.                                      |
| `--nested`                     | Enable nested rule loading (default: inherit from config or disabled).                                            |
| `--no-nested`                  | Disable nested rule loading even if `nested = true` in config.                                                    |
| `--backup`                     | Enable creation of `.bak` backup files (default: from config or enabled).                                         |
| `--no-backup`                  | Disable creation of `.bak` backup files.                                                                          |
| `--skills`                     | Enable skills support (experimental, default: enabled).                                                           |
| `--no-skills`                  | Disable skills support.                                                                                           |
| `--subagents`                  | Enable subagents support (experimental, default: disabled).                                                       |
| `--no-subagents`               | Disable subagents support.                                                                                        |
| `--dry-run`                    | Preview changes without writing files.                                                                            |
| `--local-only`                 | Skip `$XDG_CONFIG_HOME` when looking for configuration.                                                           |
| `--verbose` / `-v`             | Display detailed output during execution.                                                                         |

> **CLI Notes:** Standard `--help` and `--version` flags are available, and boolean flags also support `--no-*` negation (for example, `--no-mcp-overwrite`, `--no-dry-run`, `--no-local-only`, `--no-keep-backups`). Option parsing is strict: unknown flags, repeated single-value string flags (`--project-root`, `--agents`, `--config`), and empty `--agents` tokens fail with an error. `apply`, `revert`, and non-global `init` refuse to run from inside a `.ruler/` directory.

### Common Examples

**Apply rules to all configured agents:**

```bash
ruler apply
```

**Apply rules only to GitHub Copilot and Claude:**

```bash
ruler apply --agents copilot,claude
```

**Apply rules only to Firebase Studio:**

```bash
ruler apply --agents firebase
```

**Apply rules only to Warp:**

```bash
ruler apply --agents warp
```

**Apply rules only to Trae AI:**

```bash
ruler apply --agents trae
```

**Apply rules only to RooCode:**

```bash
ruler apply --agents roo
```

**Use a specific configuration file:**

```bash
ruler apply --config ./team-configs/ruler.frontend.toml
```

**Apply rules with verbose output:**

```bash
ruler apply --verbose
```

**Apply rules but skip MCP and .gitignore updates:**

```bash
ruler apply --no-mcp --no-gitignore
```

## Usage: The `revert` Command

The `revert` command restores supported agent configuration files from backups (`.bak` files) when available, or removes Ruler-generated files. It does not revert **skills** or **subagents**.

- **Provenance verification**: `.bak` files are restored only when a matching `.ruler-generated` provenance sidecar exists; files without a verified backup are deleted only when Ruler provenance exists (and unverified `.bak` files are always preserved regardless of `--keep-backups`).
- **Full-revert cleanup**: Auxiliary file cleanup (such as `.gemini/settings.json`, `.mcp.json`, `.cursor/mcp.json`, `.junie/mcp/mcp.json`, `.kilocode/mcp.json`, `config.toml`, and `.vscode/settings.json` `augment.advanced`) and managed `.gitignore`/`.git/info/exclude` block removal run **only** on a full revert (when all 33 registered agents are selected).

### Why Revert is Needed

When experimenting with different rule configurations or switching between projects, you may want to:

- **Clean slate**: Remove all ruler-generated files to start fresh
- **Restore originals**: Revert modified files back to their original state
- **Selective cleanup**: Remove configurations for specific agents only
- **Safe experimentation**: Try ruler without fear of permanent changes

### Primary Command

```bash
ruler revert [options]
```

### Options

| Option                         | Description                                                                                                                                                                                                                                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--project-root <path>`        | Path to your project's root (default: current directory)                                                                                                                                                                                                                                                                                  |
| `--agents <agent1,agent2,...>` | Comma-separated list of agent names to revert (agentsmd, aider, amazonqcli, amp, antigravity, augmentcode, claude, cline, codebuddy, codex, copilot, crush, cursor, factory, firebase, firebender, gemini-cli, goose, jetbrains-ai, jules, junie, kilocode, kiro, mistral, opencode, openhands, pi, qwen, roo, trae, warp, windsurf, zed) |
| `--config <path>`              | Path to a custom `ruler.toml` configuration file                                                                                                                                                                                                                                                                                          |
| `--keep-backups`               | Keep backup files (.bak) after restoration (default: false)                                                                                                                                                                                                                                                                               |
| `--dry-run`                    | Preview changes without actually reverting files                                                                                                                                                                                                                                                                                          |
| `--verbose` / `-v`             | Display detailed output during execution                                                                                                                                                                                                                                                                                                  |
| `--local-only`                 | Only search for local .ruler directories, ignore global config                                                                                                                                                                                                                                                                            |
| `--nested`                     | Enable nested revert processing (default: inherit from config or disabled)                                                                                                                                                                                                                                                                |
| `--no-nested`                  | Disable nested revert processing even if `nested = true` in config                                                                                                                                                                                                                                                                        |

### Common Examples

**Revert all ruler changes:**

```bash
ruler revert
```

**Preview what would be reverted (dry-run):**

```bash
ruler revert --dry-run
```

**Revert only specific agents:**

```bash
ruler revert --agents claude,copilot
```

**Revert with detailed output:**

```bash
ruler revert --verbose
```

**Keep backup files after reverting:**

```bash
ruler revert --keep-backups
```

## Configuration (`ruler.toml`) in Detail

### Location

Ruler searches upward from `--project-root` for the nearest safe `.ruler/ruler.toml`, falling back to `$XDG_CONFIG_HOME/ruler/ruler.toml` (default: `~/.config/ruler/ruler.toml`) unless `--local-only` is passed. Override with the `--config` CLI option.

### Complete Example

`ruler.toml` is validated strictly with Zod: unknown keys or sections throw a validation error.

```toml
# Default agents to run when --agents is not specified
# Matches exact identifiers case-insensitively first, then display-name substrings.
# Per-agent [agents.<name>] enabled = true/false overrides default_agents when --agents is omitted
# (whereas --agents ignores [agents.<name>] enabled).
default_agents = ["copilot", "claude", "aider"]

# Enable nested rule loading for all discovered .ruler/ directories (default: false)
nested = false

# --- Global MCP Server Configuration ---
[mcp]
# Enable/disable MCP propagation globally (default: true)
enabled = true
# Global merge strategy: 'merge' or 'overwrite' (default: 'merge')
merge_strategy = "merge"

# --- MCP Server Definitions ---
[mcp_servers.filesystem]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/project"]

[mcp_servers.git]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-git", "--repository", "."]

[mcp_servers.remote_api]
url = "https://api.example.com"
# Optional numeric timeout in milliseconds (OpenCode only; stripped with a warning for other agents)
timeout = 30000

[mcp_servers.remote_api.headers]
Authorization = "Bearer your-token"

# --- Global .gitignore Configuration ---
[gitignore]
# Enable/disable automatic .gitignore updates (default: true)
enabled = true
# Write managed entries to .git/info/exclude instead of .gitignore (default: false)
local = false

# --- Backup Configuration ---
[backup]
# Enable/disable creation of .bak backup files (default: true)
enabled = true

# --- Skills Configuration (Experimental) ---
[skills]
# Enable/disable skills propagation from .ruler/skills/ (default: true)
enabled = true

# --- Subagents Configuration (Experimental) ---
# Legacy [subagents] is also accepted as a deprecated fallback.
[agents]
# Enable/disable native subagent propagation from .ruler/agents/ (default: false)
enabled = false
# Also append .ruler/agents/*.md into top-level rule files (default: false)
include_in_rules = false
# Remove stale Ruler-managed subagent files when disabled or deselected (default: false)
cleanup_orphaned = false

# --- Agent-Specific Configurations ---
[agents.copilot]
enabled = true

[agents.claude]
enabled = true
output_path = "CLAUDE.md"

# Agent-specific MCP server overrides (highest precedence for this agent)
[agents.claude.mcp_servers.remote_api]
url = "https://claude-mcp.example.com"

[agents.aider]
enabled = true
output_path_instructions = "AGENTS.md"
output_path_config = ".aider.conf.yml"

# OpenAI Codex CLI agent and MCP config
[agents.codex]
enabled = true
output_path = "AGENTS.md"
output_path_config = ".codex/config.toml"

# Agent-specific MCP configuration for Codex CLI
[agents.codex.mcp]
enabled = true
merge_strategy = "merge"

[agents.firebase]
enabled = true
output_path = ".idx/airules.md"

[agents.gemini-cli]
enabled = true

[agents.jules]
enabled = true

[agents.junie]
enabled = true
output_path = ".junie/guidelines.md"

[agents.junie.mcp]
enabled = true
merge_strategy = "merge"

# Agent-specific MCP configuration
[agents.cursor.mcp]
enabled = true
merge_strategy = "merge"

# Disable specific agents
[agents.windsurf]
enabled = false

[agents.kilocode]
enabled = true
output_path = "AGENTS.md"

[agents.warp]
enabled = true
output_path = "WARP.md"
```

**Selector and path validation:**

- Blank or unrecognised agent selectors in `--agents`, `default_agents`, or `[agents.<name>]` throw an error.
- Configured `output_path`, `output_path_instructions`, and `output_path_config` values must resolve inside `projectRoot` and may not target `.ruler/` source files (only paths under `.ruler/.generated/` with non-symlinked components are permitted).

### Configuration Precedence

1. **CLI flags** (e.g., `--agents`, `--no-mcp`, `--mcp-overwrite`, `--no-gitignore`)
   - Note: `--mcp` / `--with-mcp` defaults to `true` and does **not** override `[mcp] enabled = false` or `[agents.<name>.mcp] enabled = false` (effective value is `cliMcpEnabled && (agentConfig?.mcp?.enabled ?? config.mcp?.enabled ?? true)`). There is also no CLI flag to override `merge_strategy = "overwrite"` back to `"merge"`.
2. **Settings in `ruler.toml`** (`default_agents`, specific agent settings, global sections)
3. **Ruler's built-in defaults**:
   - All agents enabled with standard output paths
   - `[mcp]`: `enabled = true`, `merge_strategy = "merge"`
   - `[gitignore]`: `enabled = true`, `local = false`
   - `[backup]`: `enabled = true`
   - `[skills]`: `enabled = true`
   - `[agents]`: `enabled = false`, `include_in_rules = false`, `cleanup_orphaned = false`
   - `nested = false`

## MCP (Model Context Protocol) Server Configuration

MCP provides broader context to AI models through server configurations. Ruler can manage and distribute these settings across compatible agents.

### TOML Configuration (Recommended)

You can now define MCP servers directly in `ruler.toml` using the `[mcp_servers.<name>]` syntax:

```toml
# Global MCP behavior
[mcp]
enabled = true
merge_strategy = "merge"  # or "overwrite"

# Local (stdio) server
[mcp_servers.filesystem]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/project"]

[mcp_servers.filesystem.env]
API_KEY = "your-api-key"

# Remote server
[mcp_servers.search]
url = "https://mcp.example.com"

[mcp_servers.search.headers]
Authorization = "Bearer your-token"
"X-API-Version" = "v1"
```

Agent-specific MCP servers can be defined under `[agents.<agent>.mcp_servers.<name>]`.
They are applied only to that agent and override global servers with the same name:

```toml
[agents.cursor.mcp_servers.slack]
url = "https://mcp.slack.com/mcp"
auth = { CLIENT_ID = "CURSOR_ID" }

[agents.claude.mcp_servers.slack]
type = "http"
url = "https://mcp.slack.com/mcp"
oauth = { clientId = "CLAUDE_ID", callbackPort = 3118 }
```

### Legacy `.ruler/mcp.json` (Deprecated)

For backward compatibility, you can still use the JSON format; a warning is issued encouraging migration to TOML. The file is no longer created during `ruler init`. JSONC comments and trailing commas are stripped (while preserving quoted strings), `"servers"` is accepted alongside `"mcpServers"`, and `command` should be a string (arrays silently keep only `command[0]`).

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/path/to/project"
      ]
    },
    "git": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-git", "--repository", "."]
    }
  }
}
```

### Configuration Precedence

When both TOML and JSON configurations are present:

1. **Servers from `mcp.json` and `[mcp_servers.*]` are always merged** (`{ ...jsonMcpServers, ...tomlMcpServers }`), with TOML servers taking precedence over JSON servers of the same name.
2. **Agent-specific `[agents.<agent>.mcp_servers.<name>]`** definitions form the highest-precedence layer for that agent.
3. **`merge_strategy = "overwrite"`** governs only how Ruler writes into each agent's native MCP config file (replacing existing servers there rather than merging with them); it does not disable merging `mcp.json` with `[mcp_servers.*]`.
4. **Deprecation warning**: shown once per `.ruler/` directory (so multiple warnings can appear in nested mode).

### Server Types and Per-Agent Transforms

**Local/stdio servers** require a `command` field:

```toml
[mcp_servers.local_server]
command = "node"
args = ["server.js"]

[mcp_servers.local_server.env]
DEBUG = "1"
```

**Remote servers** require a `url` field (headers optional):

```toml
[mcp_servers.remote_server]
url = "https://api.example.com"

[mcp_servers.remote_server.headers]
Authorization = "Bearer token"
```

**Normalization and transport transforms:**

- Any user-supplied `type` (such as `type = "http"` in the Claude example above) is normalized internally to `'remote'` or `'stdio'`, then rewritten or stripped per agent. Servers with both `command` and `url` normalize to remote with a warning; `args` is stripped on remote servers, and `url`, `headers`, `auth`, and `oauth` are stripped on stdio servers.
- **`timeout`**: optional numeric value used by OpenCode only; stripped with a warning for other agents.
- **Standard JSON merges**: during merges, alias keys (`mcp`, `mcpServers`, `servers`, `mcp_servers`, `context_servers`) are consolidated into the agent's canonical server key.
- **Per-agent output formats**:
  - **Claude Code, Aider, GitHub Copilot, CodeBuddy, Crush**: remote `type` is rewritten to `sse` or `http` (`crush` writes under top-level `mcp`).
  - **Kilo Code**: remote `type` is rewritten to `streamable-http`.
  - **Factory Droid**: remote `type` is rewritten to `http`.
  - **Firebase Studio**: stdio-only; remote servers are rewritten to `npx -y mcp-remote@latest <url>` with `--header` arguments and `type` stripped.
  - **Gemini CLI, Zed, Codex CLI**: `type` is stripped. Zed writes under `context_servers` with `source: "custom"`. Codex CLI writes remote `headers` as `http_headers` in `.codex/config.toml`.
  - **OpenCode**: `type` is mapped to `local` or `remote`, with `environment`, `enabled: true`, and `$schema`.
  - **Mistral (`mistral`)**: written as `[[mcp_servers]]` entries in `.vibe/config.toml` with `transport = "stdio"` or `"http"`.
  - **OpenHands**: remote URLs matching the path-segment heuristic `/\/sse(\/|$)/i` become `sse_servers` and others become `shttp_servers`, merged by URL. Only `Authorization: Bearer <token>` (alone or paired with `Content-Type`/`Accept`, at most 2 headers) is supported and extracted into `api_key`; any other headers throw an error.

Ruler uses this configuration with the `merge` (default) or `overwrite` strategy, controlled by `ruler.toml` or CLI flags.

**Home Directory Safety:** Ruler never writes MCP configuration files outside your project root. Any historical references to user home directories (e.g. `~/.codeium/windsurf/mcp_config.json` or `~/.zed/settings.json`) have been removed; only project-local paths are targeted.

**Note for OpenAI Codex CLI:** To apply the local Codex CLI MCP configuration, set the `CODEX_HOME` environment variable to your project’s `.codex` directory:

```bash
export CODEX_HOME="$(pwd)/.codex"
```

## Skills Support (Experimental)

**⚠️ Experimental Feature**: Skills support is currently experimental. Skills are only propagated to agents with native skills support; other agents are skipped with a warning.

Ruler can manage and propagate skills to supported AI agents. Skills are stored in `.ruler/skills/` and are automatically distributed to compatible agents when you run `ruler apply`.

### How It Works

Skills are specialized knowledge packages that extend AI agent capabilities with domain-specific expertise, workflows, or tool integrations. Ruler discovers skills in your `.ruler/skills/` directory and propagates them to compatible agents:

- **Agents with native skills support (19 agents across 15 unique directories)**: Skills are copied directly to each agent's native skills directory:
  - **Claude Code**: `.claude/skills/`
  - **CodeBuddy**: `.codebuddy/skills/`
  - **GitHub Copilot**: `.github/skills/`
  - **Kilo Code**: `.claude/skills/` (shared with Claude Code)
  - **OpenAI Codex CLI**: `.agents/skills/` (shared with Goose, Amp, and Zed)
  - **OpenCode**: `.opencode/skills/`
  - **Pi Coding Agent**: `.pi/skills/`
  - **Goose**: `.agents/skills/` (shared with Codex CLI, Amp, and Zed)
  - **Amp**: `.agents/skills/` (shared with Codex CLI, Goose, and Zed)
  - **Zed**: `.agents/skills/` (shared with Codex CLI, Goose, and Amp)
  - **Antigravity**: `.agent/skills/`
  - **Factory Droid**: `.factory/skills/`
  - **Mistral (`mistral`, Mistral Vibe)**: `.vibe/skills/`
  - **RooCode (`roo`)**: `.roo/skills/`
  - **Gemini CLI**: `.gemini/skills/`
  - **Junie**: `.junie/skills/`
  - **Cursor**: `.cursor/skills/`
  - **Windsurf**: `.windsurf/skills/`
  - **Kiro**: `.kiro/skills/`

**Propagation behaviour:**

- **Ownership manifest & collision safety**: Each target directory tracks Ruler-managed entries in `.ruler-managed.json`. Pre-existing unmanaged top-level collisions are silently skipped.
- **Copying & symlinks**: When at least one valid skill (containing `SKILL.md`) is discovered, Ruler copies all regular top-level entries from `.ruler/skills/` into each selected target directory; if zero valid skills are found, propagation returns early without copying. Symlinks are skipped.
- **Cleanup when disabled**: When skills are disabled (`--no-skills` or `[skills] enabled = false`), Ruler cleans up Ruler-managed entries across all 15 unique native skills directories.
- **Nested isolation**: In nested mode, skills are discovered and propagated independently per `.ruler/` directory.

### Skills Directory Structure

Skills can be organized flat or nested:

```
.ruler/skills/
├── my-skill/
│   ├── SKILL.md           # Required: skill instructions/knowledge
│   ├── helper.py          # Optional: additional resources (scripts)
│   └── reference.md       # Optional: additional resources (docs)
└── another-skill/
    └── SKILL.md
```

Each skill must contain:

- `SKILL.md` - Primary skill file with instructions or knowledge base

Skills can optionally include additional resources like:

- Markdown files with supplementary documentation
- Python, JavaScript, or other scripts
- Configuration files or data

### Configuration

Skills support is **enabled by default** but can be controlled via:

**CLI flags:**

```bash
# Enable skills (default)
ruler apply --skills

# Disable skills
ruler apply --no-skills
```

**Configuration in `ruler.toml`:**

```toml
[skills]
enabled = true  # or false to disable
```

### Non-native Agents

If you run Ruler for agents that do not support native skills, Ruler logs a warning and skips skills propagation for those agents.

### `.gitignore` Integration

When skills support and gitignore integration are enabled, `.ruler/skills/` exists with regular top-level entries, and one or more native-skills agents are selected, Ruler adds each target's manifest and managed top-level entries (leading `/`, no trailing `/`) to the managed Ruler block—for example:

```gitignore
/.claude/skills/.ruler-managed.json
/.claude/skills/my-skill
/.agents/skills/.ruler-managed.json
/.agents/skills/my-skill
```

Whole skill directories are not ignored, so user-created skills in the same target directory remain unaffected. When `[gitignore] local = true` or `--gitignore-local` is active, these entries are written to `.git/info/exclude` instead of `.gitignore`.

### Requirements

- **For agents with native skills support** (Claude Code, CodeBuddy, GitHub Copilot, Kilo Code, OpenAI Codex CLI, OpenCode, Pi Coding Agent, Goose, Amp, Zed, Antigravity, Factory Droid, Mistral, RooCode, Gemini CLI, Junie, Cursor, Windsurf, Kiro): No additional requirements.

### Validation

Ruler validates discovered skills and issues warnings for:

- Missing required file (`SKILL.md`)
- Invalid directory structures (directories without `SKILL.md` and no sub-skills)

Warnings don't prevent propagation but help identify potential issues.

When OpenCode is selected, Ruler also checks skill YAML frontmatter against
the [OpenCode skills contract](https://opencode.ai/docs/skills/): a 1–64 character
`name` matching `/^[a-z0-9]+(?:-[a-z0-9]+)*$/` (lowercase letters and digits,
single-hyphen separated; no leading, trailing, or consecutive hyphens) and
matching the containing directory, plus a non-empty `description` of at most
1024 characters. Duplicate source names and conflicting native skill copies are
reported. Identical copies in multiple agent directories do not produce a Ruler
conflict warning, though OpenCode itself can still report duplicate names
because it also discovers `.claude/skills/` and `.agents/skills/` (and stale
native copies left in `.claude/skills/` or `.agents/skills/` can also trigger
OpenCode conflict diagnostics). These diagnostics do not filter or rewrite
skills: metadata, scripts, and supporting assets are copied unchanged.

### Dry-Run Mode

Test skills propagation without writing files:

```bash
ruler apply --dry-run --verbose
```

`--dry-run` skips all file writes. With `--verbose`, Ruler logs only the discovered skill count and target directories; individual managed entry paths appear only indirectly in the `.gitignore` dry-run output when gitignore integration is enabled.

### Example Workflow

```bash
# 1. Add a skill to your project
mkdir -p .ruler/skills/my-skill
cat > .ruler/skills/my-skill/SKILL.md << 'EOF'
---
name: my-skill
description: Project-specific TypeScript, testing, and code style guidelines.
---

# My Custom Skill

This skill provides specialized knowledge for...

## Usage

When working on this project, always follow these guidelines:
- Use TypeScript for all new code
- Write tests for all features
- Follow the existing code style
EOF

# 2. Apply to all agents (skills enabled by default)
ruler apply

# 3. Skills are now available to compatible agents:
#    - Claude Code & Kilo Code: .claude/skills/my-skill/
#    - CodeBuddy: .codebuddy/skills/my-skill/
#    - GitHub Copilot: .github/skills/my-skill/
#    - OpenAI Codex CLI, Goose, Amp & Zed: .agents/skills/my-skill/
#    - OpenCode: .opencode/skills/my-skill/
#    - Pi Coding Agent: .pi/skills/my-skill/
#    - Antigravity: .agent/skills/my-skill/
#    - Factory Droid: .factory/skills/my-skill/
#    - Mistral (Mistral Vibe): .vibe/skills/my-skill/
#    - RooCode: .roo/skills/my-skill/
#    - Gemini CLI: .gemini/skills/my-skill/
#    - Junie: .junie/skills/my-skill/
#    - Cursor: .cursor/skills/my-skill/
#    - Windsurf: .windsurf/skills/my-skill/
#    - Kiro: .kiro/skills/my-skill/
```

## Subagents Support (Experimental)

> **⚠️ Experimental:** Subagents support is experimental and behavior may change in future releases.

Ruler can distribute named, delegatable **subagents** from a single source of truth (`.ruler/agents/`) to each agent's native subagent location. Each source file is one Markdown file with YAML frontmatter; Ruler transforms it into the format the target agent expects.

### How It Works

For agents with a native subagent primitive, Ruler writes one file per subagent into the target directory:

| Agent            | Target location                        | Format                                   |
| ---------------- | -------------------------------------- | ---------------------------------------- |
| Claude Code      | `.claude/agents/<relative-path>.md`    | Markdown + YAML frontmatter              |
| CodeBuddy        | `.codebuddy/agents/<relative-path>.md` | Markdown + YAML frontmatter              |
| Cursor           | `.cursor/agents/<relative-path>.md`    | Markdown + YAML frontmatter              |
| OpenAI Codex CLI | `.codex/agents/<relative-path>.toml`   | TOML (one self-contained file per agent) |
| GitHub Copilot   | `.github/agents/<relative-path>.md`    | Markdown + YAML frontmatter              |
| OpenCode         | `.opencode/agents/<relative-path>.md`  | Markdown + YAML frontmatter              |

Other agents (Windsurf, RooCode, Aider, Gemini CLI, …) do not yet have a comparable native subagent primitive and are skipped with a warning. Subagent propagation will be added when those agents ship a comparable file format.

### Source Format

Author each subagent as `.ruler/agents/<name>.md` (nested folders are supported and preserved in outputs):

```markdown
---
name: code-reviewer
description: Use PROACTIVELY after a feature/fix is implemented. Reviews against SOLID/DRY/KISS. Read-only.
tools: [Read, Grep, Glob, Bash]
model: inherit
readonly: true
is_background: false
---

# Code Reviewer

You operate in a fresh context window with read-only access. Your job is to
review the diff and surrounding code against the design principles and return
a structured verdict.
```

**Required frontmatter fields:**

| Field         | Type   | Notes                                                                      |
| ------------- | ------ | -------------------------------------------------------------------------- |
| `name`        | string | Must match the filename stem (`code-reviewer.md` → `name: code-reviewer`). |
| `description` | string | When the parent agent should delegate to this subagent.                    |

**Optional frontmatter fields:**

| Field           | Type                 | Used by                                                                                                                                    | Default behavior                                                                                                                                                                                                                                                                                                             |
| --------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tools`         | `string \| string[]` | Claude & CodeBuddy (verbatim), Copilot (mapped to aliases), OpenCode (mapped to permissions)                                               | Comma-separated strings are split and trimmed. Cursor / Codex ignore; omitted if absent.                                                                                                                                                                                                                                     |
| `model`         | `string`             | All six targets                                                                                                                            | Cursor defaults to `inherit`. Claude & CodeBuddy emit `model` verbatim including `inherit` (omit only if absent). Copilot omits `inherit`. Codex omits `inherit` and drops Claude aliases (`sonnet`, `opus`, `haiku`; warns only with `--verbose` or `--dry-run`). OpenCode omits `inherit`/absent and rejects bare aliases. |
| `readonly`      | `boolean`            | Claude Code (verbatim), Cursor (verbatim), Codex (`sandbox_mode`), Copilot (`disable-model-invocation`), OpenCode (restricted permissions) | Defaults to `false` for Cursor; omitted by CodeBuddy and others when absent. When `readonly: true` and `tools` is absent, OpenCode still emits `permission` with `"*": deny` and `READONLY_TOOLS` allowed.                                                                                                                   |
| `is_background` | `boolean`            | Claude Code (verbatim), Cursor (verbatim), CodeBuddy (`background`)                                                                        | Defaults to `false` for Cursor; omitted otherwise. OpenCode emits a warning when `is_background: true`.                                                                                                                                                                                                                      |

For GitHub Copilot, Ruler unconditionally emits `'user-invocable': true`, and source `tools` (Claude vocabulary: `Read`, `Grep`, `Bash`, …) are translated to Copilot's aliases (`read`, `search`, `execute`, …). Tools that do not have a Copilot equivalent are dropped silently on a normal apply; pass `--verbose` (or use `--dry-run` to preview) to see which tools were dropped.

### OpenCode models, providers, and permissions

Each subagent can select a different provider and model through `targets.opencode`:

```markdown
---
name: reviewer
description: Review code changes using the project checklist.
model: inherit
targets:
  opencode:
    model: anthropic/claude-sonnet-4-5-20250929
    permission:
      edit: deny
      bash: deny
      skill:
        '*': deny
        code-review: allow
---

Load the code-review skill and review the diff.
```

A second definition can use `targets.opencode.model: openai/gpt-5`, or a
configured custom provider such as `company/team/model`. These are examples of
identifiers, not a guarantee of model availability. Ruler does not register
providers or configure credentials; use OpenCode's configuration and `/connect`.
See [OpenCode providers](https://opencode.ai/docs/providers/).

Model resolution is per subagent:

1. Use `targets.opencode.model` when supplied; otherwise use the shared `model`.
2. An absent value or `inherit` omits the generated `model`. OpenCode then inherits
   the invoking agent's model and provider. An explicit target `inherit` overrides
   a shared explicit model.
3. An explicit value must be `provider/model`; model IDs may contain additional
   slashes. Bare aliases such as `sonnet` are ambiguous and produce a diagnostic.
   Override them for OpenCode or explicitly choose `inherit`.

This fallback handles missing model configuration; it does not fail over between
providers after authentication, quota, or execution errors. Provider availability
is resolved by OpenCode at runtime, including global configuration. Ruler does
not maintain a provider allowlist or make network requests during generation.

Ruler always emits `mode: subagent`. It preserves nested source paths and omits
the source `name` field so OpenCode derives the name from the relative path
(for example, `review/security.md` becomes `review/security`). Target overrides
are consumed only by OpenCode and are not emitted to Claude, CodeBuddy, Cursor,
Codex, or Copilot. Currently the supported OpenCode overrides are `model` and
`permission`. Root-level names `build`, `plan`, `general`, `explore`,
`compaction`, `title`, and `summary` are reserved to avoid replacing OpenCode's
built-in agents. Rename those source files or place them in a subdirectory (for
example, `team/build.md`).

Source `tools` are mapped to OpenCode permissions (`Read` → `read`, `Bash` →
`bash`, `Edit`/`Write` → `edit`, `Task` → `task`, `Skill` → `skill`, `TodoWrite`
→ `todowrite`, and the corresponding search/web tools `Grep`, `Glob`, `WebFetch`,
`WebSearch`). An explicit tool list starts with `"*": deny`; an empty list
denies every tool. Unknown tools are omitted with a warning.
`targets.opencode.permission` overrides the mapped entries and supports `allow`,
`ask`, `deny`, and ordered pattern rules, including `skill` and `task`. Pattern
order is preserved because OpenCode uses the last matching rule. The permissions
`webfetch`, `websearch`, `todowrite`, `question`, and `doom_loop` accept only a
single action, not pattern maps. Permission maps must be YAML mappings;
timestamps and other special YAML values are rejected.

`readonly: true` uses a conservative permission policy: only `read`, `glob`,
`grep`, `list`, `skill`, `webfetch`, and `websearch` may be enabled (and when
`tools` is absent, Ruler emits `"*": deny` with those read-only tools allowed).
Shell, edits, delegation, and unlisted tools remain denied. Conflicting explicit
overrides produce a diagnostic. These are OpenCode tool permissions, not an OS
sandbox. An override of `"*"` must retain a global `deny`: either `"*": deny` or
a pattern map containing `"*": deny` with only deny actions. Empty or partial
wildcard maps are rejected because they would remove the global restriction.
`is_background: true` produces a warning: background execution is a runtime
option, not a static field Ruler can translate.

Before updating OpenCode subagents, Ruler renders the whole target. If an agent
uses a reserved name or has an invalid model or permission setting, it warns and leaves that
target's existing files unchanged; other selected targets can still update.
Use `ruler apply --agents opencode --subagents --dry-run` to preview generation.
See [OpenCode agents](https://opencode.ai/docs/agents/) for native behavior.

### Configuration

Subagent propagation is **disabled by default**. Opt in via CLI flag or `ruler.toml`:

```bash
ruler apply --subagents   # enable subagent propagation for one run
```

```toml
# .ruler/ruler.toml
[agents]
enabled = true
# include_in_rules = true  # also append .ruler/agents/*.md into top-level CLAUDE.md / AGENTS.md (default: false)
# cleanup_orphaned = true  # remove stale Ruler-managed subagent files and manifests (default: false)
```

> **Note:** the previous release used `[subagents]` for these keys. `[subagents]` is still honored as a fallback with a deprecation warning, and will be removed in a future release. Please migrate to `[agents]`.

`[agents] enabled` controls only native subagent propagation from `.ruler/agents/`. It is independent from `[agents.<name>] enabled` (which toggles per-coding-agent output like `CLAUDE.md` / `AGENTS.md`).

CLI flags take precedence over `ruler.toml`, which takes precedence over the default (disabled).

### Validation

Source files are validated at discovery time:

- Files without YAML frontmatter or with malformed YAML frontmatter are skipped with a warning.
- Files missing required `name` or `description`, or with empty values, are skipped with a warning.
- Files where `name` does not match the filename stem are skipped with a warning.
- Invalid types for optional fields (`tools`, `model`, `readonly`, `is_background`) are skipped with a warning.
- Errors inside `targets.opencode` are isolated to the OpenCode target: Ruler warns and skips updating OpenCode's subagents without skipping that subagent for other selected targets.
- Unknown frontmatter keys are dropped (not errored).

### Dry-Run Mode

Use `--dry-run` to skip all file writes. Per-file `Write ...` plan lines are printed only for OpenCode; the other five targets emit generic status lines only when `--verbose` is also passed.

### `.gitignore` Integration

When subagents are enabled, generated files and the ownership manifest for each
selected target are added to the Ruler-managed block of `.gitignore`. For example:

```
/.opencode/agents/reviewer.md
/.opencode/agents/.ruler-managed.json
```

Use `--no-gitignore` to opt out.

### Cleanup

Subagent propagation does **not** currently have explicit `ruler revert` support. By default, `ruler apply` is non-destructive and leaves existing native subagent directories untouched when subagents are disabled, deselected, or missing. When `[agents] cleanup_orphaned = true` is set, Ruler removes only the files listed in `.ruler-managed.json` (plus `.ruler-managed.json` itself, deleting the target directory only if it becomes empty). This cleanup runs when subagents are disabled (`[agents] enabled = false` or `--no-subagents`), for deselected native-subagent targets when enabled, when `.ruler/agents/` is missing, or when `.ruler/agents/` contains zero valid subagents.

### Example Workflow

```bash
# 1. Author a subagent in your project
mkdir -p .ruler/agents
cat > .ruler/agents/code-reviewer.md << 'EOF'
---
name: code-reviewer
description: Reviews changes against SOLID/DRY/KISS
tools: [Read, Grep, Glob]
readonly: true
---

You review code changes for quality.
EOF

# 2. Opt subagents in (default is disabled — see [agents] section above)
echo -e "\n[agents]\nenabled = true" >> .ruler/ruler.toml

# 3. Apply
ruler apply

# 4. The subagent is now available in each agent's native location:
#    - Claude Code:  .claude/agents/code-reviewer.md
#    - CodeBuddy:    .codebuddy/agents/code-reviewer.md
#    - Cursor:       .cursor/agents/code-reviewer.md
#    - Codex CLI:    .codex/agents/code-reviewer.toml
#    - GitHub Copilot: .github/agents/code-reviewer.md
#    - OpenCode: .opencode/agents/code-reviewer.md
```

### Limitations

- **No explicit revert command.** Optional cleanup is available via `[agents] cleanup_orphaned = true` and a subsequent `apply`.
- **Managed files, not whole directories.** Ruler tracks generated files in `.ruler-managed.json`, replaces those files on apply, and removes stale managed files during regeneration. User-created native files are preserved; colliding unmanaged paths are skipped with a warning. Manual edits to Ruler-managed files will be overwritten.
- **No support yet for agents without a native subagent primitive.** Windsurf, RooCode, Aider, Gemini CLI, and others are skipped with a warning. Propagation will be added when those agents ship a comparable file format.

## `.gitignore` Integration

Ruler automatically manages your `.gitignore` file (or `.git/info/exclude` in local mode) to keep generated agent configuration files out of version control.

### How it Works

- Creates or updates `.gitignore` in your project root (or `.git/info/exclude` when `[gitignore] local = true` or `--gitignore-local` is set)
- Adds repo-root-relative POSIX paths **prefixed with `/`** inside a managed block marked with `# START Ruler Generated Files` and `# END Ruler Generated Files`, sorted alphabetically
- Deduplicates against entries already present outside the Ruler block and excludes `.ruler/` source files (only generated paths under `.ruler/.generated/` are included)
- Also includes Ruler sidecar and manifest paths as applicable (`.bak`, `.ruler-generated`, and `.ruler-managed.json`)
- Preserves existing content outside the managed block
- **Linked worktrees (`--gitignore-local` / `[gitignore] local = true`)**: resolves and writes to (and `ruler revert` cleans from) the shared common git directory's `info/exclude`, which affects all linked worktrees, and fails closed on untrusted `gitdir:` pointers.

### Example `.gitignore` Section (sample - actual list depends on enabled agents)

```gitignore
# Your existing rules
node_modules/
*.log

# START Ruler Generated Files
/.aider.conf.yml
/.clinerules
/AGENTS.md
/CLAUDE.md
# END Ruler Generated Files

dist/
```

### Control Options

- **CLI flags**: `--gitignore`, `--no-gitignore`, `--gitignore-local`, `--no-gitignore-local`
- **Configuration**: `[gitignore].enabled` and `[gitignore].local` in `ruler.toml`
- **Default**: enabled (`local = false`)

### Backup Control

- **CLI flags**: `--backup`, `--no-backup`
- **Configuration**: `[backup].enabled` in `ruler.toml`
- **Default**: enabled
- **Provenance & safety**: When backing up a pre-existing file, Ruler writes `<file>.bak` together with a `<file>.bak.ruler-generated` provenance sidecar. The original backup is preserved across repeated `ruler apply` runs. Ruler refuses to operate on symlinked or hard-linked targets/backups and fails closed if an unverified `<file>.bak` already exists without Ruler provenance.
- **Ignore entries**: Primary `<outputPath>.bak` entries are added to the managed ignore block unconditionally when backups are enabled, whereas optional/MCP output `.bak` entries are added only when those backups exist with provenance.

## Practical Usage Scenarios

### Scenario 1: Getting Started Quickly

```bash
# Initialize Ruler in your project
cd your-project
ruler init

# Edit the generated files
# - Add your coding guidelines to .ruler/AGENTS.md (or keep adding additional .md files)
# - Customize .ruler/ruler.toml if needed

# Apply rules to all AI agents
ruler apply
```

### Scenario 2: Working with worktrees

When using the default `git worktree add` command (which is also run by agent apps such as Claude Code or Codex through the interface), gitignored files are not copied over. You will need to run `ruler apply` in the new worktree (note also that `--gitignore-local` writes to the shared common git directory's `info/exclude`, so its ignore entries apply across all linked worktrees).

As an alternative you can commit your default agents files to source control.

```toml
# .ruler/ruler.toml
default_agents = ["claude", "codex"]

[gitignore]
enabled = false
```

```ignore
# Do not ignore AGENTS.md and CLAUDE.md
/.claude/*
!/.claude/skills/
/.codex/*
/.cursor
/AGENTS.md.bak
/CLAUDE.md.bak
```

To avoid having other contributors commit instructions outside of `.ruler/`, you can set up a GitHub Action to check there is no diff when running `ruler apply` in CI (the example below uses `pnpm` and matches `default_agents = ["claude", "codex"]`):

```yml
# .github/workflows/ruler-check.yml

# Verifies the committed agent files (AGENTS.md, CLAUDE.md, skills) match the .ruler/ source.
# They are committed so a fresh clone/worktree has guidance immediately; this guards against drift.
name: Ruler guidance in sync

on:
  pull_request:
  push:
    branches:
      - main
      - 'build/**'

permissions:
  contents: read

env:
  CI_NODE_VERSION: 24.15.0

jobs:
  ruler-check:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - uses: pnpm/action-setup@v5
      - name: Setup Node
        uses: actions/setup-node@v6
        with:
          node-version: ${{ env.CI_NODE_VERSION }}
          cache: 'pnpm'

      - name: Verify committed agent files match .ruler/
        run: |
          pnpm dlx @intellectronica/ruler apply --no-gitignore --no-mcp
          DRIFT="$(git status --porcelain -- AGENTS.md CLAUDE.md .claude/skills .agents/skills)"
          if [ -n "$DRIFT" ]; then
            echo "::error::Committed agent files are out of sync with .ruler/. Run 'pnpm dlx @intellectronica/ruler apply --no-gitignore --no-mcp' and commit the result."
            echo "$DRIFT"
            git --no-pager diff -- AGENTS.md CLAUDE.md .claude/skills .agents/skills
            exit 1
          fi
          echo "Agent files are in sync with .ruler/."
```

### Scenario 3: Complex Projects with Nested Rules

For large projects with multiple components or services, enable nested rule loading so each directory keeps its own independent rules and MCP bundle:

```bash
# Set up nested .ruler directories
mkdir -p src/.ruler tests/.ruler docs/.ruler

# Add component-specific instructions
echo "# API Design Guidelines" > src/.ruler/api_rules.md
echo "# Testing Best Practices" > tests/.ruler/test_rules.md
echo "# Documentation Standards" > docs/.ruler/docs_rules.md
```

```toml
# .ruler/ruler.toml
nested = true
```

```bash
# The CLI inherits nested mode from ruler.toml
ruler apply --verbose

# Override from the CLI at any time
ruler apply --no-nested
```

Ruler processes discovered `.ruler/` directories deepest-first and independently (parent rules and MCP servers are not merged into child directories), skipping dot-directories, common build/fixture directories, and nested `.git` boundaries. Root `[gitignore]` settings govern ignore updates for all nested outputs. Nested runs automatically keep every nested config enabled even if a child tries to disable it.

> [!NOTE]
> The CLI prints `"Nested mode is experimental and may change in future releases."` to stderr on every nested `apply` or `revert` run. Expect refinements in future versions.

### Scenario 4: Team Standardization

1. Create `.ruler/coding_standards.md`, `.ruler/api_usage.md`
2. Commit the `.ruler` directory to your repository
3. Team members pull changes and run `ruler apply` to update their local AI agent configurations

### Scenario 5: Project-Specific Context for AI

1. Detail your project's architecture in `.ruler/project_overview.md`
2. Describe primary data structures in `.ruler/data_models.md`
3. Run `ruler apply` to help AI tools provide more relevant suggestions

### Integration with NPM Scripts

```json
{
  "scripts": {
    "ruler:apply": "ruler apply",
    "dev": "npm run ruler:apply && your_dev_command",
    "precommit": "npm run ruler:apply"
  }
}
```

### Integration with GitHub Actions

```yaml
# .github/workflows/ruler-check.yml
name: Check Ruler Configuration
on:
  pull_request:
    paths: ['.ruler/**']

jobs:
  check-ruler:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          # Supported engines: 20.19.0, 22.12.0, or 24.x (cache: 'npm' requires package-lock.json)
          node-version: '24.x'
          cache: 'npm'

      - name: Install Ruler
        run: npm install -g @intellectronica/ruler

      - name: Apply Ruler configuration
        # Add --no-mcp as well if MCP configs are not committed to the repository
        run: ruler apply --no-gitignore --no-backup

      - name: Check for uncommitted changes
        run: |
          if [[ -n $(git status --porcelain) ]]; then
            echo "::error::Ruler configuration is out of sync!"
            echo "Please run 'ruler apply' locally and commit the changes."
            exit 1
          fi
```

## Troubleshooting

### Common Issues

**"Cannot find module" errors:**

- Ensure Ruler is installed globally: `npm install -g @intellectronica/ruler`
- Or use `npx @intellectronica/ruler`

**Permission denied errors:**

- On Unix systems, you may need `sudo` for global installation

**Agent files not updating:**

- Check if the agent is enabled in `ruler.toml`
- Verify agent isn't excluded by `--agents` flag
- Use `--verbose` to see detailed execution logs

**Configuration validation errors:**

- Ruler validates `ruler.toml` strictly and will show specific error details (including unknown keys or invalid selectors/paths)
- Check that all configuration values match the expected types and formats

**Codex 32 KiB project instructions budget warning:**

- When generating instructions for OpenAI Codex CLI (`codex`), Ruler warns if the `<!-- Generated by Ruler -->` header plus the concatenated rules exceed 32 KiB (`32 * 1024` bytes). Shorten your rules or increase `project_doc_max_bytes` in Codex.

### Debug Mode

Use `--verbose` flag to see detailed execution logs:

```bash
ruler apply --verbose
```

`[ruler:verbose]` diagnostic lines are written to **stderr**, while `[ruler]` and `[ruler:dry-run]` status lines are written to **stdout**.

This shows:

- Configuration loading details
- Agent selection logic
- File processing information
- MCP configuration steps

## FAQ

**Q: Can I use different rules for different agents?**
A: Currently, all agents receive the same concatenated rules. For agent-specific instructions, include sections in your rule files like "## GitHub Copilot Specific" or "## Aider Configuration".

**Q: How do I set up different instructions for different parts of my project?**
A: Enable nested mode either by setting `nested = true` in `ruler.toml` or by passing `ruler apply --nested`. The CLI inherits the config setting by default, but `--no-nested` always wins if you need to opt out for a run. Nested mode discovers all `.ruler/` directories in the hierarchy and applies each one independently (deepest-first—parent rules and MCP servers are not merged into child directories), forces child configs to remain nested, applies root `[gitignore]` settings to the root ignore file, and logs `"Nested mode is experimental and may change in future releases."` to stderr on every nested run.

**Q: How do I temporarily disable Ruler for an agent?**
A: Set `enabled = false` in `ruler.toml` under `[agents.agentname]`, or use `--agents` flag to specify only the agents you want.

**Q: What happens to my existing agent configuration files?**
A: When backups are enabled, Ruler creates `<file>.bak` along with a `<file>.bak.ruler-generated` provenance sidecar before replacing pre-existing files, preserving the original backup across repeated applies. Ruler refuses symlinked or hard-linked targets/backups and fails closed if an unverified `.bak` file already exists.

**Q: Can I run Ruler in CI/CD pipelines?**
A: Yes! Use `ruler apply --no-gitignore --no-backup` (plus `--no-mcp` if MCP configs are not committed) in CI to avoid modifying `.gitignore` or creating backup files. See the GitHub Actions example above.

**Q: How do I migrate from older versions using `instructions.md`?**
A: Simply rename `.ruler/instructions.md` to `.ruler/AGENTS.md` (recommended). If you keep the legacy file and omit `AGENTS.md`, Ruler will still use it (without emitting the old deprecation warning). Having both causes `AGENTS.md` to take precedence; the legacy file is still concatenated afterward.

**Q: How does OpenHands MCP propagation classify servers?**
A: Local stdio servers become `stdio_servers`. Remote URLs matching the path-segment heuristic `/\/sse(\/|$)/i` are classified as `sse_servers`; others become `shttp_servers` (merged by URL). Only `Authorization: Bearer <token>` (alone or paired with `Content-Type`/`Accept`, at most 2 headers) is supported and extracted into `api_key`; any other headers cause an error.

**Q: Where is Zed configuration written now?**
A: Ruler writes `.zed/settings.json` inside the project root (not the user home dir) and transforms MCP server definitions to Zed's `context_servers` format including `source: "custom"`.

**Q: What changed about MCP initialization?**
A: `ruler init` now only adds commented-out example MCP server sections to `ruler.toml` instead of creating `.ruler/mcp.json`. The JSON file is still consumed if present, but TOML servers win on name conflicts.

**Q: Is Kiro supported?**
A: Yes. Kiro receives concatenated rules at `.kiro/steering/ruler_kiro_instructions.md`, MCP servers at `.kiro/settings/mcp.json`, and skills at `.kiro/skills/`.

## Development

### Setup

```bash
git clone https://github.com/intellectronica/ruler.git
cd ruler
npm install   # also runs the "prepare" script (npm run build)
```

### Testing

```bash
# Run all tests with coverage (same as npm run test:coverage)
npm test

# Run tests with coverage
npm run test:coverage

# Run integration and end-to-end tests
npm run test:integration

# Run tests in watch mode
npm run test:watch
```

### Build & Code Quality

```bash
# Clean dist/ and compile TypeScript
npm run build

# Remove dist/
npm run clean

# Verify package-lock.json version matches package.json
npm run check:package-lock

# Run linting
npm run lint

# Check formatting without modifying files
npm run format:check

# Run formatting
npm run format
```

## Contributing

Ruler does not accept pull requests from outside contributors, and external pull requests are closed automatically.

Issues are very welcome. For bug reports, reproducible cases, feature requests, or ideas, please [open an issue](https://github.com/intellectronica/ruler/issues). See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## License

MIT

---

© Eleanor Berger  
[ai.intellectronica.net](https://ai.intellectronica.net/)
