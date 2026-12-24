import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { JsonStore, type FileSystemLike } from '../../src/persistence.js';
import { createServer } from '../../src/server.js';
import { ShopStore } from '../../src/store.js';

const roots: string[] = [];
afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => fs.rm(root, { recursive: true, force: true })));
});

describe('server extra branches', () => {
  it('covers text parsing and persistence failures', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-extra-'));
    roots.push(root);
    const fsLike: FileSystemLike = {
      readFile: (file, encoding) => fs.readFile(file, encoding),
      writeFile: async (file, data, encoding) => {
        if (file.endsWith('state.json.tmp')) throw new Error('disk full');
        await fs.writeFile(file, data, encoding);
      },
      rename: (from, to) => fs.rename(from, to),
      mkdir: (dir, options) => fs.mkdir(dir, options),
    };
    const store = new ShopStore(
      new JsonStore(path.join(root, 'state.json'), fsLike),
      fsLike,
      path.join(root, 'receipts'),
    );
    await store.initialize();
    const server = createServer(store);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('address unavailable');
    const base = `http://127.0.0.1:${address.port}`;

    const oversized = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ value: 'x'.repeat(1_048_577) }),
    });
    expect(oversized.status).toBe(413);

    const text = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: '{"name":"Fern","category":"Shade","priceCents":525,"stock":1}',
    });
    expect(text.status).toBe(500);

    const badText = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: 'not-json',
    });
    expect(badText.status).toBe(400);

    const validPersistence = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Rose', category: 'Flower', priceCents: 200, stock: 1 }),
    });
    expect(validPersistence.status).toBe(500);

    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });
});
