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

function nodeFs(): FileSystemLike {
  return {
    readFile: (file, encoding) => fs.readFile(file, encoding),
    writeFile: (file, data, encoding) => fs.writeFile(file, data, encoding),
    rename: (from, to) => fs.rename(from, to),
    mkdir: (dir, options) => fs.mkdir(dir, options),
  };
}

describe('server error branches', () => {
  it('covers duplicate, rating, stock, search, receipt and method branches', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-branches-'));
    roots.push(root);
    const fsLike = nodeFs();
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

    const add = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Fern', category: 'Shade', priceCents: 525, stock: 1 }),
    });
    expect(add.status).toBe(201);

    expect((await fetch(`${base}/api/items?q=fern`)).status).toBe(200);

    const duplicate = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'fern', category: 'Other', priceCents: 100, stock: 1 }),
    });
    expect(duplicate.status).toBe(409);

    const badRating = await fetch(`${base}/api/items/P-1/ratings`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 9 }),
    });
    expect(badRating.status).toBe(400);

    const order = await fetch(`${base}/api/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ itemId: 'P-1', quantity: 1 }),
    });
    expect(order.status).toBe(201);

    const oversell = await fetch(`${base}/api/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ itemId: 'P-1', quantity: 1 }),
    });
    expect(oversell.status).toBe(409);

    expect((await fetch(`${base}/api/orders/1/receipt`)).status).toBe(200);
    expect((await fetch(`${base}/api/orders/2/receipt`)).status).toBe(404);
    expect((await fetch(`${base}/unknown`, { method: 'PATCH' })).status).toBe(404);

    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });
});
