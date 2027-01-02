import * as fs from 'fs/promises';
import * as path from 'path';
import { setupTestProject, teardownTestProject, runRuler } from '../harness';

describe('Saetta AI Code integration', () => {
  let projectRoot: string;

  beforeEach(async () => {
    ({ projectRoot } = await setupTestProject({
      '.ruler/AGENTS.md': '# Project rules\nFollow the project conventions.\n',
      '.ruler/ruler.toml': `
[mcp_servers.local]
command = "node"
args = ["server.js"]

[mcp_servers.remote]
url = "https://example.com/mcp"

[agents]
enabled = true
cleanup_orphaned = true
`,
      '.ruler/agents/reviewer.md': `---
name: reviewer
description: Reviews changes
---
Review the changes.
`,
      '.ruler/skills/example/SKILL.md': '# Example skill\n',
      '.saetta/mcp.json': JSON.stringify({
        mcpServers: { existing: { command: 'existing' } },
      }),
    }));
  });

  afterEach(async () => {
    await teardownTestProject(projectRoot);
  });

  it('applies rules, project MCP and subagents without propagating skills', async () => {
    runRuler('apply --agents saetta', projectRoot);

    expect(
      await fs.readFile(path.join(projectRoot, 'AGENTS.md'), 'utf8'),
    ).toContain('Follow the project conventions.');
    const mcp = JSON.parse(
      await fs.readFile(path.join(projectRoot, '.saetta/mcp.json'), 'utf8'),
    );
    expect(mcp.mcpServers.existing.command).toBe('existing');
    expect(mcp.mcpServers.local.command).toBe('node');
    expect(mcp.mcpServers.remote.url).toBe('https://example.com/mcp');
    const subagent = await fs.readFile(
      path.join(projectRoot, '.saetta/agents/reviewer.md'),
      'utf8',
    );
    expect(subagent).toContain('name: reviewer');
    expect(subagent).toContain('description: Reviews changes');
    expect(subagent).toContain('Review the changes.');
    await expect(
      fs.access(path.join(projectRoot, '.saetta/skills')),
    ).rejects.toThrow();
    const gitignore = await fs.readFile(
      path.join(projectRoot, '.gitignore'),
      'utf8',
    );
    expect(gitignore).toContain('/.saetta/mcp.json');
    expect(gitignore).toContain('/.saetta/agents/reviewer.md');

    runRuler('apply --agents saetta --no-subagents', projectRoot);
    await expect(
      fs.access(path.join(projectRoot, '.saetta/agents/reviewer.md')),
    ).rejects.toThrow();

    runRuler('revert --agents saetta', projectRoot);
    await expect(
      fs.access(path.join(projectRoot, 'AGENTS.md')),
    ).rejects.toThrow();
    const restored = JSON.parse(
      await fs.readFile(path.join(projectRoot, '.saetta/mcp.json'), 'utf8'),
    );
    expect(restored.mcpServers).toEqual({ existing: { command: 'existing' } });
  });

  it('writes to SAETTA.md when present and restores it on revert', async () => {
    await fs.writeFile(
      path.join(projectRoot, 'SAETTA.md'),
      'Existing instructions\n',
    );
    runRuler('apply --agents saetta --no-mcp --no-subagents', projectRoot);
    expect(
      await fs.readFile(path.join(projectRoot, 'SAETTA.md'), 'utf8'),
    ).toContain('Follow the project conventions.');
    await expect(
      fs.access(path.join(projectRoot, 'AGENTS.md')),
    ).rejects.toThrow();
    runRuler('revert --agents saetta', projectRoot);
    expect(await fs.readFile(path.join(projectRoot, 'SAETTA.md'), 'utf8')).toBe(
      'Existing instructions\n',
    );
  });

  it('previews generated subagents without writing files', async () => {
    const output = runRuler(
      'apply --agents saetta --dry-run --verbose',
      projectRoot,
    );
    expect(output).toContain('.saetta/agents/reviewer.md');
    await expect(
      fs.access(path.join(projectRoot, 'AGENTS.md')),
    ).rejects.toThrow();
    await expect(
      fs.access(path.join(projectRoot, '.saetta/agents')),
    ).rejects.toThrow();
  });
});
