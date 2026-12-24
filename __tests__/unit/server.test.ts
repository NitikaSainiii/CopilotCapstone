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

describe('Leaf & Pot server routes', () => {
  it('renders pages, form posts, 404, and invalid JSON responses', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-server-'));
    roots.push(root);
    const fsLike = nodeFs();
    const store = new ShopStore(
      new JsonStore(path.join(root, 'state.json'), fsLike),
      fsLike,
      path.join(root, 'receipts'),
    );
    const server = createServer(store);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('address unavailable');
    const base = `http://127.0.0.1:${address.port}`;

    expect((await fetch(base)).status).toBe(200);
    expect((await fetch(`${base}/search?q=fern`)).status).toBe(200);

    const form = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ name: 'Fern', category: 'Shade', priceCents: '525', stock: '2' }),
      redirect: 'manual',
    });
    expect(form.status).toBe(303);

    expect((await fetch(`${base}/missing`)).status).toBe(404);
    const invalid = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{broken',
    });
    expect(invalid.status).toBe(400);

    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  it('returns not-found and validation errors', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-errors-'));
    roots.push(root);
    const fsLike = nodeFs();
    const store = new ShopStore(
      new JsonStore(path.join(root, 'state.json'), fsLike),
      fsLike,
      path.join(root, 'receipts'),
    );
    const server = createServer(store);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('address unavailable');
    const base = `http://127.0.0.1:${address.port}`;

    expect(
      (
        await fetch(`${base}/api/items/missing/ratings`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: '{"rating":3}',
        })
      ).status,
    ).toBe(404);
    expect(
      (
        await fetch(`${base}/api/orders`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: '{"itemId":"missing","quantity":1}',
        })
      ).status,
    ).toBe(404);
    expect((await fetch(`${base}/api/orders/999/receipt`)).status).toBe(404);

    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });
});
