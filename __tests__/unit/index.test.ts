import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { startShop } from '../../src/index.js';

const roots: string[] = [];
afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => fs.rm(root, { recursive: true, force: true })));
});

describe('startShop', () => {
  it('starts and closes a server with a runtime data file', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-index-'));
    roots.push(root);
    process.env.LEAF_POT_DATA_FILE = path.join(root, 'state.json');
    const started = await startShop(0);
    expect(started.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
    await started.close();
    await expect(started.close()).rejects.toThrow();
    delete process.env.LEAF_POT_DATA_FILE;
  });

  it('starts with the default data path when no override is configured', async () => {
    delete process.env.LEAF_POT_DATA_FILE;
    const started = await startShop(0);
    expect(started.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
    await started.close();
  });
});
