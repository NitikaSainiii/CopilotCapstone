import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const execFileAsync = promisify(execFile);
const protocolVersion = '2024-11-05';
const maxDiffContext = 20;

async function runGit(args, repositoryPath) {
  const { stdout } = await execFileAsync('git', args, {
    cwd: repositoryPath,
    encoding: 'utf8',
    maxBuffer: 1024 * 1024,
    windowsHide: true,
  });
  return stdout;
}

function toolDefinitions() {
  return [
    {
      name: 'git_status',
      description: 'Read the status of the configured Git repository.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    },
    {
      name: 'git_diff',
      description: 'Read unstaged, staged, or all tracked changes in the configured repository.',
      inputSchema: {
        type: 'object',
        properties: {
          scope: { type: 'string', enum: ['unstaged', 'staged', 'all'] },
          contextLines: { type: 'integer', minimum: 0, maximum: maxDiffContext },
        },
        additionalProperties: false,
      },
    },
    {
      name: 'git_log',
      description: 'Read recent commit summaries from the configured Git repository.',
      inputSchema: {
        type: 'object',
        properties: { count: { type: 'integer', minimum: 1, maximum: 50 } },
        additionalProperties: false,
      },
    },
    {
      name: 'git_branches',
      description: 'List local branches in the configured Git repository.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    },
  ];
}

function errorResponse(id, code, message) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

function toolError(message) {
  return { content: [{ type: 'text', text: message }], isError: true };
}

export async function handleRequest(request, repositoryPath, runGitLike = runGit) {
  const id = request?.id;
  const method = request?.method;
  const params = request?.params;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: 'leaf-pot-git-mcp', version: '1.0.0' },
      },
    };
  }

  if (method === 'notifications/initialized') return null;

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: toolDefinitions() } };
  }

  if (method !== 'tools/call') {
    return errorResponse(id, -32601, 'Method not found');
  }

  const name = params?.name;
  const args = params?.arguments ?? {};
  let gitArgs;

  if (name === 'git_status') {
    gitArgs = ['status', '--short', '--branch'];
  } else if (name === 'git_diff') {
    const scope = args.scope ?? 'unstaged';
    const contextLines = args.contextLines ?? 3;
    if (!['unstaged', 'staged', 'all'].includes(scope)) {
      return { jsonrpc: '2.0', id, result: toolError('Invalid diff scope.') };
    }
    if (!Number.isInteger(contextLines) || contextLines < 0 || contextLines > maxDiffContext) {
      return { jsonrpc: '2.0', id, result: toolError('Invalid diff context line count.') };
    }
    const prefix = scope === 'staged' ? ['diff', '--cached'] : ['diff'];
    if (scope === 'all') prefix.push('HEAD');
    gitArgs = [...prefix, '--no-ext-diff', '--no-textconv', `--unified=${contextLines}`, '--'];
  } else if (name === 'git_log') {
    const count = args.count ?? 10;
    if (!Number.isInteger(count) || count < 1 || count > 50) {
      return { jsonrpc: '2.0', id, result: toolError('Invalid commit count.') };
    }
    gitArgs = [
      'log',
      `--max-count=${count}`,
      '--date=iso-strict',
      '--pretty=format:%h%x09%ad%x09%s',
    ];
  } else if (name === 'git_branches') {
    gitArgs = ['branch', '--list', '--no-color'];
  } else {
    return { jsonrpc: '2.0', id, result: toolError('Unknown read-only Git tool.') };
  }

  try {
    const output = await runGitLike(gitArgs, repositoryPath);
    return {
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text: output || '(no output)' }] },
    };
  } catch {
    return { jsonrpc: '2.0', id, result: toolError('Unable to read Git data.') };
  }
}

async function processLines(repositoryPath) {
  const decoder = new TextDecoder();
  let buffer = '';

  async function processLine(line) {
    if (!line.trim()) return;
    let response;
    try {
      response = await handleRequest(JSON.parse(line), repositoryPath);
    } catch {
      response = errorResponse(null, -32700, 'Parse error');
    }
    if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
  }

  for await (const chunk of process.stdin) {
    buffer += decoder.decode(chunk, { stream: true });
    let newline = buffer.indexOf('\n');
    while (newline !== -1) {
      const line = buffer.slice(0, newline);
      buffer = buffer.slice(newline + 1);
      await processLine(line);
      newline = buffer.indexOf('\n');
    }
  }
  buffer += decoder.decode();
  await processLine(buffer);
}

async function start() {
  const requestedPath = resolve(process.argv[2] ?? process.cwd());
  const repositoryPath = (await runGit(['rev-parse', '--show-toplevel'], requestedPath)).trim();
  await processLines(repositoryPath);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await start().catch(() => {
    process.stderr.write('Git MCP could not open the configured repository.\n');
    process.exitCode = 1;
  });
}
