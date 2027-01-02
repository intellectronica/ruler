export const ERROR_PREFIX = '[ruler]';
// Centralized default rules filename. Now points to 'AGENTS.md'.
// Legacy '.ruler/instructions.md' is still supported as a fallback with a warning.
export const DEFAULT_RULES_FILENAME = 'AGENTS.md';

export function actionPrefix(dry: boolean): string {
  return dry ? '[ruler:dry-run]' : '[ruler]';
}

export function createRulerError(message: string, context?: string): Error {
  const fullMessage = context
    ? `${ERROR_PREFIX} ${message} (Context: ${context})`
    : `${ERROR_PREFIX} ${message}`;
  return new Error(fullMessage);
}

export function logVerbose(message: string, isVerbose: boolean): void {
  if (isVerbose) {
    console.error(`[ruler:verbose] ${message}`);
  }
}

/**
 * Centralized logging functions with consistent output streams and prefixing.
 * - info/verbose go to stdout (user-visible progress)
 * - warn/error go to stderr (problems)
 */

export function logInfo(message: string, dryRun = false): void {
  const prefix = actionPrefix(dryRun);
  console.log(`${prefix} ${message}`);
}

export function logWarn(message: string, dryRun = false): void {
  const prefix = actionPrefix(dryRun);
  console.warn(`${prefix} ${message}`);
}

export function logError(message: string, dryRun = false): void {
  const prefix = actionPrefix(dryRun);
  console.error(`${prefix} ${message}`);
}

export function logVerboseInfo(
  message: string,
  isVerbose: boolean,
  dryRun = false,
): void {
  if (isVerbose) {
    const prefix = actionPrefix(dryRun);
    console.log(`${prefix} ${message}`);
  }
}

// Skills-related constants
export const SKILLS_DIR = 'skills';
export const RULER_SKILLS_PATH = '.ruler/skills';
export const CLAUDE_SKILLS_PATH = '.claude/skills';
export const CODEBUDDY_SKILLS_PATH = '.codebuddy/skills';
export const CODEX_SKILLS_PATH = '.agents/skills';
export const OPENCODE_SKILLS_PATH = '.opencode/skills';
export const PI_SKILLS_PATH = '.pi/skills';
export const GOOSE_SKILLS_PATH = '.agents/skills';
export const VIBE_SKILLS_PATH = '.vibe/skills';
export const ROO_SKILLS_PATH = '.roo/skills';
export const GEMINI_SKILLS_PATH = '.gemini/skills';
export const JUNIE_SKILLS_PATH = '.junie/skills';
export const CURSOR_SKILLS_PATH = '.cursor/skills';
export const WINDSURF_SKILLS_PATH = '.windsurf/skills';
export const FACTORY_SKILLS_PATH = '.factory/skills';
export const ANTIGRAVITY_SKILLS_PATH = '.agent/skills';
export const KIRO_SKILLS_PATH = '.kiro/skills';
export const GITHUB_SKILLS_PATH = '.github/skills';
export const SKILL_MD_FILENAME = 'SKILL.md';

// Subagents-related constants
export const RULER_SUBAGENTS_PATH = '.ruler/agents';
export const CLAUDE_SUBAGENTS_PATH = '.claude/agents';
export const CODEBUDDY_SUBAGENTS_PATH = '.codebuddy/agents';
export const CURSOR_SUBAGENTS_PATH = '.cursor/agents';
export const CODEX_SUBAGENTS_PATH = '.codex/agents';
export const COPILOT_SUBAGENTS_PATH = '.github/agents';
export const OPENCODE_SUBAGENTS_PATH = '.opencode/agents';
export const SAETTA_SUBAGENTS_PATH = '.saetta/agents';
