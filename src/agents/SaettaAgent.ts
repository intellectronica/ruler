import { existsSync } from 'fs';
import * as path from 'path';
import { AgentsMdAgent } from './AgentsMdAgent';

export class SaettaAgent extends AgentsMdAgent {
  getIdentifier(): string {
    return 'saetta';
  }

  getName(): string {
    return 'Saetta AI Code';
  }

  getDefaultOutputPath(projectRoot: string): string {
    const saettaPath = path.join(projectRoot, 'SAETTA.md');
    return existsSync(saettaPath)
      ? saettaPath
      : super.getDefaultOutputPath(projectRoot);
  }

  getMcpServerKey(): string {
    return 'mcpServers';
  }

  supportsMcpStdio(): boolean {
    return true;
  }

  supportsMcpRemote(): boolean {
    return true;
  }

  supportsNativeSubagents(): boolean {
    return true;
  }
}
