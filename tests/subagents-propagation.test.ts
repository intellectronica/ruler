import * as path from 'path';
import * as fs from 'fs/promises';
import * as os from 'os';
import * as yaml from 'js-yaml';
import { parse as parseTOML } from '@iarna/toml';
import {
  propagateSubagentsForClaude,
  propagateSubagentsForCodeBuddy,
  propagateSubagentsForCursor,
  propagateSubagentsForCodex,
  propagateSubagentsForCopilot,
  propagateSubagentsForSaetta,
} from '../src/core/SubagentsProcessor';
import {
  CLAUDE_SUBAGENTS_PATH,
  CODEBUDDY_SUBAGENTS_PATH,
  CURSOR_SUBAGENTS_PATH,
  CODEX_SUBAGENTS_PATH,
  COPILOT_SUBAGENTS_PATH,
  SAETTA_SUBAGENTS_PATH,
} from '../src/constants';
import type { SubagentInfo } from '../src/types';

const RULER_MANAGED_MANIFEST = '.ruler-managed.json';

function makeSubagent(overrides: Partial<SubagentInfo> = {}): SubagentInfo {
  return {
    name: 'reviewer',
    path: '/virtual/reviewer.md',
    valid: true,
    frontmatter: {
      name: 'reviewer',
      description: 'Reviews code',
      ...(overrides.frontmatter ?? {}),
    },
    body: 'You review code.\n',
    ...overrides,
  };
}

function readFrontmatter(content: string): {
  meta: Record<string, unknown>;
  body: string;
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(content);
  if (!match) {
    throw new Error(`No frontmatter found in:\n${content}`);
  }
  const meta = yaml.load(match[1]) as Record<string, unknown>;
  return { meta, body: match[2] };
}

type Propagator = (
  projectRoot: string,
  subagents: SubagentInfo[],
  options: { dryRun: boolean; verbose?: boolean },
) => Promise<string[]>;

describe('Subagents per-agent propagators', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ruler-subagents-prop-'));
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it.each([
    [
      'Claude',
      propagateSubagentsForClaude,
      CLAUDE_SUBAGENTS_PATH,
      'reviewer.md',
    ],
    [
      'CodeBuddy',
      propagateSubagentsForCodeBuddy,
      CODEBUDDY_SUBAGENTS_PATH,
      'reviewer.md',
    ],
    [
      'Cursor',
      propagateSubagentsForCursor,
      CURSOR_SUBAGENTS_PATH,
      'reviewer.md',
    ],
    [
      'Codex',
      propagateSubagentsForCodex,
      CODEX_SUBAGENTS_PATH,
      'reviewer.toml',
    ],
    [
      'Copilot',
      propagateSubagentsForCopilot,
      COPILOT_SUBAGENTS_PATH,
      'reviewer.md',
    ],
    [
      'Saetta',
      propagateSubagentsForSaetta,
      SAETTA_SUBAGENTS_PATH,
      'reviewer.md',
    ],
  ] as [string, Propagator, string, string][])(
    'preserves unmanaged %s files that collide with generated subagents',
    async (_name, propagate, targetRelPath, outputRelPath) => {
      const targetPath = path.join(tmpDir, targetRelPath, outputRelPath);
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.writeFile(targetPath, 'native agent', 'utf8');

      await propagate(tmpDir, [makeSubagent()], { dryRun: false });

      await expect(fs.readFile(targetPath, 'utf8')).resolves.toBe(
        'native agent',
      );
      await expect(
        fs
          .readFile(
            path.join(tmpDir, targetRelPath, RULER_MANAGED_MANIFEST),
            'utf8',
          )
          .then((content) => JSON.parse(content).paths),
      ).resolves.toEqual([]);
    },
  );

  it('flattens Saetta paths and leaves existing files unchanged on duplicate names', async () => {
    const sub = makeSubagent({ sourceRelativePath: 'team/reviewer.md' });
    await propagateSubagentsForSaetta(tmpDir, [sub], { dryRun: false });
    const target = path.join(tmpDir, SAETTA_SUBAGENTS_PATH, 'reviewer.md');
    const original = await fs.readFile(target, 'utf8');
    const { meta, body } = readFrontmatter(original);
    expect(meta).toEqual({ name: 'reviewer', description: 'Reviews code' });
    expect(body.trim()).toBe('You review code.');
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await propagateSubagentsForSaetta(
        tmpDir,
        [sub, makeSubagent({ sourceRelativePath: 'other/reviewer.md' })],
        { dryRun: false },
      );
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('multiple source files have the same name'),
      );
      expect(await fs.readFile(target, 'utf8')).toBe(original);
    } finally {
      warn.mockRestore();
    }
  });

  describe('Claude propagator', () => {
    it('writes a passthrough markdown file preserving all source frontmatter', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          tools: ['Read', 'Grep'],
          model: 'inherit',
          readonly: true,
          is_background: false,
        },
      });

      await propagateSubagentsForClaude(tmpDir, [sub], { dryRun: false });

      const target = path.join(tmpDir, CLAUDE_SUBAGENTS_PATH, 'reviewer.md');
      const content = await fs.readFile(target, 'utf8');
      const { meta, body } = readFrontmatter(content);

      expect(meta.name).toBe('reviewer');
      expect(meta.description).toBe('Reviews code');
      expect(meta.tools).toEqual(['Read', 'Grep']);
      expect(meta.model).toBe('inherit');
      expect(meta.readonly).toBe(true);
      expect(meta.is_background).toBe(false);
      expect(body.trim()).toBe('You review code.');
    });

    it('omits optional fields when absent in source', async () => {
      const sub = makeSubagent();
      await propagateSubagentsForClaude(tmpDir, [sub], { dryRun: false });
      const target = path.join(tmpDir, CLAUDE_SUBAGENTS_PATH, 'reviewer.md');
      const content = await fs.readFile(target, 'utf8');
      const { meta } = readFrontmatter(content);
      expect(meta.tools).toBeUndefined();
      expect(meta.model).toBeUndefined();
    });

    it('does not write files in dry-run mode', async () => {
      const sub = makeSubagent();
      await propagateSubagentsForClaude(tmpDir, [sub], { dryRun: true });
      await expect(
        fs.access(path.join(tmpDir, CLAUDE_SUBAGENTS_PATH)),
      ).rejects.toThrow();
    });

    it('replaces existing target directory atomically', async () => {
      // First write
      await propagateSubagentsForClaude(
        tmpDir,
        [
          makeSubagent({
            name: 'old',
            frontmatter: { name: 'old', description: 'old' },
            path: '/v/old.md',
          }),
        ],
        { dryRun: false },
      );
      const oldTarget = path.join(tmpDir, CLAUDE_SUBAGENTS_PATH, 'old.md');
      await expect(fs.access(oldTarget)).resolves.toBeUndefined();

      // Second write replaces
      await propagateSubagentsForClaude(tmpDir, [makeSubagent()], {
        dryRun: false,
      });
      await expect(fs.access(oldTarget)).rejects.toThrow();
      await expect(
        fs.access(path.join(tmpDir, CLAUDE_SUBAGENTS_PATH, 'reviewer.md')),
      ).resolves.toBeUndefined();
    });

    it('preserves existing unmanaged native subagent files', async () => {
      const unmanagedTarget = path.join(
        tmpDir,
        CLAUDE_SUBAGENTS_PATH,
        'local.md',
      );
      await fs.mkdir(path.dirname(unmanagedTarget), { recursive: true });
      await fs.writeFile(unmanagedTarget, 'local agent', 'utf8');

      await propagateSubagentsForClaude(tmpDir, [makeSubagent()], {
        dryRun: false,
      });

      await expect(fs.readFile(unmanagedTarget, 'utf8')).resolves.toBe(
        'local agent',
      );
      await expect(
        fs.access(path.join(tmpDir, CLAUDE_SUBAGENTS_PATH, 'reviewer.md')),
      ).resolves.toBeUndefined();
    });

    it('preserves nested source-relative paths', async () => {
      const sub = makeSubagent({ sourceRelativePath: 'sub/reviewer.md' });
      await propagateSubagentsForClaude(tmpDir, [sub], { dryRun: false });
      await expect(
        fs.access(path.join(tmpDir, CLAUDE_SUBAGENTS_PATH, 'sub/reviewer.md')),
      ).resolves.toBeUndefined();
    });
  });

  describe('Cursor propagator', () => {
    it('drops tools and applies defaults for absent fields', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          tools: ['Read', 'Grep'],
        },
      });

      await propagateSubagentsForCursor(tmpDir, [sub], { dryRun: false });
      const target = path.join(tmpDir, CURSOR_SUBAGENTS_PATH, 'reviewer.md');
      const content = await fs.readFile(target, 'utf8');
      const { meta, body } = readFrontmatter(content);

      expect(meta.tools).toBeUndefined();
      expect(meta.name).toBe('reviewer');
      expect(meta.description).toBe('Reviews code');
      expect(meta.model).toBe('inherit');
      expect(meta.readonly).toBe(false);
      expect(meta.is_background).toBe(false);
      expect(body.trim()).toBe('You review code.');
    });

    it('passes readonly: true through verbatim', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          readonly: true,
        },
      });
      await propagateSubagentsForCursor(tmpDir, [sub], { dryRun: false });
      const content = await fs.readFile(
        path.join(tmpDir, CURSOR_SUBAGENTS_PATH, 'reviewer.md'),
        'utf8',
      );
      const { meta } = readFrontmatter(content);
      expect(meta.readonly).toBe(true);
    });
  });

  describe('Codex propagator', () => {
    it('writes a self-contained TOML file with required fields', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          model: 'gpt-5',
          readonly: true,
        },
      });
      await propagateSubagentsForCodex(tmpDir, [sub], { dryRun: false });

      const target = path.join(tmpDir, CODEX_SUBAGENTS_PATH, 'reviewer.toml');
      const raw = await fs.readFile(target, 'utf8');
      const parsed = parseTOML(raw) as Record<string, unknown>;

      expect(parsed.name).toBe('reviewer');
      expect(parsed.description).toBe('Reviews code');
      expect(parsed.developer_instructions).toContain('You review code.');
      expect(parsed.model).toBe('gpt-5');
      expect(parsed.sandbox_mode).toBe('read-only');
    });

    it('omits model when set to inherit', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          model: 'inherit',
        },
      });
      await propagateSubagentsForCodex(tmpDir, [sub], { dryRun: false });
      const raw = await fs.readFile(
        path.join(tmpDir, CODEX_SUBAGENTS_PATH, 'reviewer.toml'),
        'utf8',
      );
      const parsed = parseTOML(raw) as Record<string, unknown>;
      expect(parsed.model).toBeUndefined();
    });

    it('omits sandbox_mode when readonly is not set', async () => {
      const sub = makeSubagent();
      await propagateSubagentsForCodex(tmpDir, [sub], { dryRun: false });
      const raw = await fs.readFile(
        path.join(tmpDir, CODEX_SUBAGENTS_PATH, 'reviewer.toml'),
        'utf8',
      );
      const parsed = parseTOML(raw) as Record<string, unknown>;
      expect(parsed.sandbox_mode).toBeUndefined();
    });

    it('preserves multiline body content through TOML round-trip', async () => {
      const body = 'Line 1\nLine 2 with "quotes"\nLine 3 with \\backslash\n';
      const sub = makeSubagent({ body });
      await propagateSubagentsForCodex(tmpDir, [sub], { dryRun: false });
      const raw = await fs.readFile(
        path.join(tmpDir, CODEX_SUBAGENTS_PATH, 'reviewer.toml'),
        'utf8',
      );
      const parsed = parseTOML(raw) as Record<string, unknown>;
      expect(parsed.developer_instructions).toBe(body);
    });

    it('preserves nested source-relative paths and changes extension to .toml', async () => {
      const sub = makeSubagent({ sourceRelativePath: 'sub/reviewer.md' });
      await propagateSubagentsForCodex(tmpDir, [sub], { dryRun: false });
      await expect(
        fs.access(path.join(tmpDir, CODEX_SUBAGENTS_PATH, 'sub/reviewer.toml')),
      ).resolves.toBeUndefined();
    });
  });

  describe('Copilot propagator', () => {
    it('maps Claude tools to Copilot aliases and dedupes', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          tools: ['Read', 'Grep', 'Glob', 'Bash'],
        },
      });

      await propagateSubagentsForCopilot(tmpDir, [sub], { dryRun: false });

      const target = path.join(tmpDir, COPILOT_SUBAGENTS_PATH, 'reviewer.md');
      const content = await fs.readFile(target, 'utf8');
      const { meta } = readFrontmatter(content);

      expect(Array.isArray(meta.tools)).toBe(true);
      const tools = meta.tools as string[];
      // Read→read, Grep→search, Glob→search (deduped), Bash→execute
      expect(tools).toContain('read');
      expect(tools).toContain('search');
      expect(tools).toContain('execute');
      expect(tools.filter((t) => t === 'search')).toHaveLength(1);
    });

    it('derives disable-model-invocation from readonly: true', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          readonly: true,
        },
      });
      await propagateSubagentsForCopilot(tmpDir, [sub], { dryRun: false });
      const content = await fs.readFile(
        path.join(tmpDir, COPILOT_SUBAGENTS_PATH, 'reviewer.md'),
        'utf8',
      );
      const { meta } = readFrontmatter(content);
      expect(meta['disable-model-invocation']).toBe(true);
      expect(meta['user-invocable']).toBe(true);
    });

    it('omits tools when source has none', async () => {
      const sub = makeSubagent();
      await propagateSubagentsForCopilot(tmpDir, [sub], { dryRun: false });
      const content = await fs.readFile(
        path.join(tmpDir, COPILOT_SUBAGENTS_PATH, 'reviewer.md'),
        'utf8',
      );
      const { meta } = readFrontmatter(content);
      expect(meta.tools).toBeUndefined();
    });

    it('omits model when source uses inherit', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          model: 'inherit',
        },
      });
      await propagateSubagentsForCopilot(tmpDir, [sub], { dryRun: false });
      const content = await fs.readFile(
        path.join(tmpDir, COPILOT_SUBAGENTS_PATH, 'reviewer.md'),
        'utf8',
      );
      const { meta } = readFrontmatter(content);
      expect(meta.model).toBeUndefined();
    });

    describe('unmapped-tool warnings', () => {
      const subWithUnknownTool = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          tools: ['Read', 'NotARealTool'],
        },
      });

      it('stays silent on a normal apply (no verbose, no dry-run)', async () => {
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
        try {
          await propagateSubagentsForCopilot(tmpDir, [subWithUnknownTool], {
            dryRun: false,
          });
          const calls = warnSpy.mock.calls.flat().join('\n');
          expect(calls).not.toMatch(/NotARealTool/);
        } finally {
          warnSpy.mockRestore();
        }
      });

      it('emits the warning when verbose is enabled', async () => {
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
        try {
          await propagateSubagentsForCopilot(tmpDir, [subWithUnknownTool], {
            dryRun: false,
            verbose: true,
          });
          const calls = warnSpy.mock.calls.flat().join('\n');
          expect(calls).toMatch(/NotARealTool/);
        } finally {
          warnSpy.mockRestore();
        }
      });

      it('emits the warning during dry-run regardless of verbose', async () => {
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
        try {
          await propagateSubagentsForCopilot(tmpDir, [subWithUnknownTool], {
            dryRun: true,
          });
          const calls = warnSpy.mock.calls.flat().join('\n');
          expect(calls).toMatch(/NotARealTool/);
        } finally {
          warnSpy.mockRestore();
        }
      });
    });
  });

  describe('CodeBuddy propagator', () => {
    it('writes markdown file to .codebuddy/agents with tools, model, and background mapped from is_background', async () => {
      const sub = makeSubagent({
        frontmatter: {
          name: 'reviewer',
          description: 'Reviews code',
          tools: ['Read', 'Grep'],
          model: 'inherit',
          readonly: true,
          is_background: true,
        },
      });

      await propagateSubagentsForCodeBuddy(tmpDir, [sub], { dryRun: false });

      const target = path.join(tmpDir, CODEBUDDY_SUBAGENTS_PATH, 'reviewer.md');
      const content = await fs.readFile(target, 'utf8');
      const { meta, body } = readFrontmatter(content);

      expect(meta.name).toBe('reviewer');
      expect(meta.description).toBe('Reviews code');
      expect(meta.tools).toEqual(['Read', 'Grep']);
      expect(meta.model).toBe('inherit');
      expect(meta.background).toBe(true);
      expect(meta.is_background).toBeUndefined();
      expect(meta.readonly).toBeUndefined();
      expect(body.trim()).toBe('You review code.');
    });

    it('omits optional fields when absent in source', async () => {
      const sub = makeSubagent();
      await propagateSubagentsForCodeBuddy(tmpDir, [sub], { dryRun: false });
      const target = path.join(tmpDir, CODEBUDDY_SUBAGENTS_PATH, 'reviewer.md');
      const content = await fs.readFile(target, 'utf8');
      const { meta } = readFrontmatter(content);
      expect(meta.tools).toBeUndefined();
      expect(meta.model).toBeUndefined();
      expect(meta.background).toBeUndefined();
    });

    it('does not write files in dry-run mode', async () => {
      const sub = makeSubagent();
      const steps = await propagateSubagentsForCodeBuddy(tmpDir, [sub], {
        dryRun: true,
      });
      expect(steps).toEqual([
        `Write ${path.join(CODEBUDDY_SUBAGENTS_PATH, 'reviewer.md')}`,
      ]);
      await expect(
        fs.access(path.join(tmpDir, CODEBUDDY_SUBAGENTS_PATH)),
      ).rejects.toThrow();
    });
  });
});
