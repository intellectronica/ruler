import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

interface WorkflowStep {
  name?: string;
  uses?: string;
  with?: Record<string, unknown>;
}

interface WorkflowJob {
  if?: string;
  'runs-on'?: string;
  permissions?: Record<string, string>;
  steps?: WorkflowStep[];
}

interface WorkflowDocument {
  name?: string;
  on?: {
    pull_request?: unknown;
    pull_request_target?: {
      types?: string[];
    };
  };
  permissions?: Record<string, string>;
  jobs?: Record<string, WorkflowJob>;
}

describe('Close External Pull Requests workflow', () => {
  const workflowPath = path.join(
    process.cwd(),
    '.github',
    'workflows',
    'close-external-prs.yml',
  );

  const readWorkflow = (): { raw: string; parsed: WorkflowDocument } => {
    const raw = fs.readFileSync(workflowPath, 'utf8');
    const parsed = yaml.load(raw) as WorkflowDocument;
    return { raw, parsed };
  };

  it('triggers only on pull_request_target opened and reopened events', () => {
    const { parsed } = readWorkflow();

    expect(parsed.on?.pull_request).toBeUndefined();
    expect(parsed.on?.pull_request_target?.types).toEqual([
      'opened',
      'reopened',
    ]);
  });

  it('never checks out untrusted pull request code', () => {
    const { raw } = readWorkflow();

    expect(raw).not.toContain('actions/checkout');
  });

  it('uses minimal permissions (empty top-level and pull-requests: write on the job)', () => {
    const { parsed } = readWorkflow();

    expect(parsed.permissions).toEqual({});
    const jobs = Object.values(parsed.jobs ?? {});
    expect(jobs).toHaveLength(1);
    expect(jobs[0].permissions).toEqual({ 'pull-requests': 'write' });
  });

  it('allows repository owner, members, collaborators, and dependabot[bot]', () => {
    const { parsed } = readWorkflow();
    const job = Object.values(parsed.jobs ?? {})[0];
    const condition = job?.if ?? '';

    expect(condition).toContain(
      "github.event.pull_request.author_association != 'OWNER'",
    );
    expect(condition).toContain(
      "github.event.pull_request.author_association != 'MEMBER'",
    );
    expect(condition).toContain(
      "github.event.pull_request.author_association != 'COLLABORATOR'",
    );
    expect(condition).toContain(
      "github.event.pull_request.user.login == 'dependabot[bot]'",
    );
    expect(condition).toContain("github.event.pull_request.user.type == 'Bot'");
  });

  it('pins actions/github-script to a full 40-character commit SHA and avoids expression injection', () => {
    const { parsed } = readWorkflow();
    const job = Object.values(parsed.jobs ?? {})[0];
    const scriptStep = job?.steps?.find((step) =>
      step.uses?.startsWith('actions/github-script@'),
    );

    expect(scriptStep).toBeDefined();
    expect(scriptStep?.uses).toMatch(/^actions\/github-script@[a-f0-9]{40}$/i);

    const script = String(scriptStep?.with?.script ?? '');
    expect(script).not.toContain('${{');
    expect(script).toContain('OWNER');
    expect(script).toContain('MEMBER');
    expect(script).toContain('COLLABORATOR');
    expect(script).toContain('dependabot[bot]');
    expect(script).toContain('issues.createComment');
    expect(script).toContain('pulls.update');
    expect(script).toContain("state: 'closed'");
  });
});
