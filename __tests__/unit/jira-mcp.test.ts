import { describe, expect, it } from 'vitest';
import { fetchJiraIssue, normalizeJiraIssue, validateIssueKey } from '../../mcp/jira-server.mjs';

describe('Jira MCP adapter', () => {
  it('accepts Jira keys and rejects malformed keys', () => {
    expect(validateIssueKey('epmcdmetst-82106')).toBe('EPMCDMETST-82106');
    expect(validateIssueKey('https://jiraeu.epam.com/browse/EPMCDMETST-82106')).toBeNull();
    expect(validateIssueKey('INVALID')).toBeNull();
  });

  it('normalizes issue fields for the SDLC workflow', () => {
    const issue = normalizeJiraIssue({
      key: 'EPMCDMETST-82106',
      fields: {
        summary: 'Plant and customer order management',
        description: 'Implement inventory tracking and receipts',
        issuetype: { name: 'Story' },
        status: { name: 'Ready' },
        priority: { name: 'Medium' },
        labels: ['leaf-pot'],
        issuelinks: [{ type: { name: 'Relates' }, outwardIssue: { key: 'EPMCDMETST-1' } }],
      },
    });

    expect(issue.key).toBe('EPMCDMETST-82106');
    expect(issue.title).toBe('Plant and customer order management');
    expect(issue.links[0]?.issueKey).toBe('EPMCDMETST-1');
  });

  it('uses a read-only GET and returns normalized issue data', async () => {
    process.env.JIRA_ACCESS_TOKEN = 'test-token';
    process.env.JIRA_AUTH_MODE = 'bearer';

    const fakeFetch = async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();

      expect(url).toContain('/rest/api/2/issue/EPMCDMETST-82106');
      expect(init?.method).toBe('GET');
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer test-token');
      return new Response(
        JSON.stringify({ key: 'EPMCDMETST-82106', fields: { summary: 'Story' } }),
        {
          status: 200,
          headers: { 'content-type': 'application/json' },
        },
      );
    };

    const issue = await fetchJiraIssue('EPMCDMETST-82106', fakeFetch);
    expect(issue.key).toBe('EPMCDMETST-82106');
  });
});
