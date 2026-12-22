import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { handleRequest } from '../../mcp/git-server.mjs';

type ToolResponse = {
  result?: {
    tools?: Array<{ name: string }>;
    content?: Array<{ text: string }>;
    isError?: boolean;
  };
};

function resultOf(response: unknown): ToolResponse['result'] {
  return (response as ToolResponse).result;
}

describe('read-only Git MCP server', () => {
  let repositoryPath: string;

  beforeEach(async () => {
    repositoryPath = await mkdtemp(join(tmpdir(), 'leaf-pot-git-mcp-'));
    execFileSync('git', ['init', '-q'], { cwd: repositoryPath });
    execFileSync('git', ['config', 'core.autocrlf', 'false'], { cwd: repositoryPath });
    execFileSync('git', ['config', 'user.name', 'Test User'], { cwd: repositoryPath });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: repositoryPath });
  });

  afterEach(async () => {
    await rm(repositoryPath, { recursive: true, force: true });
  });

  it('only advertises read-only Git tools', async () => {
    const response = await handleRequest(
      { jsonrpc: '2.0', id: 1, method: 'tools/list' },
      repositoryPath,
    );
    const names = resultOf(response)?.tools?.map((tool) => tool.name);

    expect(names).toEqual(['git_status', 'git_diff', 'git_log', 'git_branches']);
    expect(names).not.toContain('git_commit');
    expect(names).not.toContain('git_checkout');
  });

  it('reads status and diffs without accepting repository paths from tool arguments', async () => {
    await writeFile(join(repositoryPath, 'plant.txt'), 'Monstera\n');
    execFileSync('git', ['add', 'plant.txt'], { cwd: repositoryPath });
    execFileSync('git', ['commit', '-q', '-m', 'Add plant'], { cwd: repositoryPath });
    await writeFile(join(repositoryPath, 'plant.txt'), 'Philodendron\n');

    const status = await handleRequest(
      {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: { name: 'git_status', arguments: {} },
      },
      repositoryPath,
    );
    const diff = await handleRequest(
      {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'git_diff', arguments: { scope: 'unstaged' } },
      },
      repositoryPath,
    );

    expect(resultOf(status)?.content?.[0]?.text).toContain('plant.txt');
    expect(resultOf(diff)?.content?.[0]?.text).toContain('+Philodendron');
  });

  it('reads commit summaries and rejects invalid limits', async () => {
    await writeFile(join(repositoryPath, 'plant.txt'), 'Monstera\n');
    execFileSync('git', ['add', 'plant.txt'], { cwd: repositoryPath });
    execFileSync('git', ['commit', '-q', '-m', 'Add plant'], { cwd: repositoryPath });

    const log = await handleRequest(
      {
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'git_log', arguments: { count: 1 } },
      },
      repositoryPath,
    );
    const invalid = await handleRequest(
      {
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: { name: 'git_log', arguments: { count: '--all' } },
      },
      repositoryPath,
    );
    const branches = await handleRequest(
      {
        jsonrpc: '2.0',
        id: 6,
        method: 'tools/call',
        params: { name: 'git_branches', arguments: {} },
      },
      repositoryPath,
    );

    expect(resultOf(log)?.content?.[0]?.text).toContain('Add plant');
    expect(resultOf(invalid)?.isError).toBe(true);
    expect(resultOf(branches)?.content?.[0]?.text).toMatch(/^\* \S+/);
  });
});
