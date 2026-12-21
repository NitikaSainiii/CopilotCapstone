import { pathToFileURL } from 'node:url';

const baseUrl = (process.env.JIRA_BASE_URL ?? 'https://jiraeu.epam.com').replace(/\/$/, '');

export function validateIssueKey(value) {
  if (typeof value !== 'string') return null;
  const match = /^([A-Z][A-Z]*-[1-9][0-9]*)$/.exec(value.trim().toUpperCase());
  return match?.[1] ?? null;
}

export function normalizeJiraIssue(issue) {
  const fields = issue.fields ?? {};
  return {
    key: issue.key,
    url: `${baseUrl}/browse/${issue.key}`,
    title: fields.summary ?? '',
    description: fields.description ?? '',
    issueType: fields.issuetype?.name ?? '',
    status: fields.status?.name ?? '',
    priority: fields.priority?.name ?? '',
    labels: Array.isArray(fields.labels) ? fields.labels : [],
    links: Array.isArray(fields.issuelinks)
      ? fields.issuelinks.map((link) => ({
          type: link.type?.name ?? '',
          issueKey: link.outwardIssue?.key ?? link.inwardIssue?.key ?? '',
        }))
      : [],
  };
}

export async function fetchJiraIssue(issueKey, fetchLike = fetch) {
  const key = validateIssueKey(issueKey);
  const accessToken = process.env.JIRA_ACCESS_TOKEN;
  const authMode = (process.env.JIRA_AUTH_MODE ?? 'bearer').toLowerCase();
  if (!key) throw new Error('Invalid Jira issue key');
  if (!accessToken) throw new Error('JIRA_ACCESS_TOKEN is not configured');

  const headers = {
    accept: 'application/json',
  };
  if (authMode === 'basic') {
    const username = process.env.JIRA_USERNAME;
    if (!username) throw new Error('JIRA_USERNAME is required for basic authentication');
    headers.authorization = `Basic ${Buffer.from(`${username}:${accessToken}`).toString('base64')}`;
  } else {
    headers.authorization = `Bearer ${accessToken}`;
  }

  const response = await fetchLike(
    `${baseUrl}/rest/api/2/issue/${encodeURIComponent(key)}?fields=*all`,
    {
      method: 'GET',
      headers,
    },
  );

  if (!response.ok) throw new Error(`Jira issue lookup failed (${response.status})`);
  const issue = await response.json();
  return normalizeJiraIssue(issue);
}

const protocolVersion = '2024-11-05';

function toolDefinitions() {
  return [
    {
      name: 'jira_get_issue',
      description: 'Read a Jira issue. No Jira write operations are available.',
      inputSchema: {
        type: 'object',
        properties: {
          issueKey: {
            type: 'string',
            pattern: '^[A-Z][A-Z]*-[1-9][0-9]*$',
            description: 'Jira issue key, for example EPMCDMETST-82106',
          },
        },
        required: ['issueKey'],
        additionalProperties: false,
      },
    },
  ];
}

function errorResponse(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}

async function handleRequest(request) {
  const { id, method, params } = request;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: 'epam-jira-mcp', version: '1.0.0' },
      },
    };
  }

  if (method === 'notifications/initialized') return null;

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: toolDefinitions() } };
  }

  if (method === 'tools/call') {
    if (params?.name !== 'jira_get_issue') {
      return errorResponse(id, -32601, 'Unknown tool');
    }
    try {
      const issue = await fetchJiraIssue(params.arguments?.issueKey);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(issue, null, 2) }],
          structuredContent: issue,
        },
      };
    } catch (error) {
      return errorResponse(
        id,
        -32000,
        error instanceof Error ? error.message : 'Jira lookup failed',
      );
    }
  }

  return errorResponse(id, -32601, 'Method not found');
}

async function processLines() {
  const decoder = new TextDecoder();
  let buffer = '';

  for await (const chunk of process.stdin) {
    buffer += decoder.decode(chunk, { stream: true });
    let newline = buffer.indexOf('\n');
    while (newline !== -1) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (line) {
        try {
          const request = JSON.parse(line);
          const response = await handleRequest(request);
          if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
        } catch {
          process.stdout.write(`${JSON.stringify(errorResponse(null, -32700, 'Parse error'))}\n`);
        }
      }
      newline = buffer.indexOf('\n');
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await processLines();
}
