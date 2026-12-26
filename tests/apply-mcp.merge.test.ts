import * as fs from 'fs/promises';
import * as path from 'path';
import os from 'os';
import { execSync } from 'child_process';
import {
  setupTestProject,
  teardownTestProject,
  runRulerWithInheritedStdio,
} from './harness';

describe('apply-mcp.merge', () => {
  let testProject: { projectRoot: string };

  beforeEach(async () => {
    const mcp = { mcpServers: { foo: { url: 'http://foo.com' } } };
    const native = { mcpServers: { bar: { url: 'http://bar.com' } } };

    testProject = await setupTestProject({
      '.ruler/mcp.json': JSON.stringify(mcp, null, 2) + '\n',
      '.mcp.json': JSON.stringify(native, null, 2) + '\n',
    });
  });

  afterEach(async () => {
    await teardownTestProject(testProject.projectRoot);
  });

  it('merges servers from .ruler/mcp.json and existing native config', async () => {
    const { projectRoot } = testProject;

    runRulerWithInheritedStdio('apply', projectRoot);

    const resultText = await fs.readFile(
      path.join(projectRoot, '.mcp.json'),
      'utf8',
    );
    const result = JSON.parse(resultText);
    expect(Object.keys(result.mcpServers).sort()).toEqual(['bar', 'foo']);
  });
});

it('preserves literal comment and comma sequences in legacy MCP arguments', async () => {
  const args = ['src/*/index.ts', 'a // b', 'x,]', 'say "hi" /* literal */'];
  const { projectRoot } = await setupTestProject({
    '.ruler/mcp.json': `{
      // Server arguments
      "mcpServers": {
        "example": {"command": "node", "args": ${JSON.stringify(args)}, /* trailing */},
      }
    }`,
  });
  try {
    runRulerWithInheritedStdio('apply --agents claude', projectRoot);
    const native = await fs.readFile(
      path.join(projectRoot, '.mcp.json'),
      'utf8',
    );
    expect(JSON.parse(native).mcpServers.example.args).toEqual(args);
  } finally {
    await teardownTestProject(projectRoot);
  }
});
