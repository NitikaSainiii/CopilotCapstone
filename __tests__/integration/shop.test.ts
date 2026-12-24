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

describe('Leaf & Pot HTTP integration', () => {
  it('supports add, search, rating, order, stock and receipt flows', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-'));
    roots.push(root);
    const fsLike = nodeFs();
    const store = new ShopStore(
      new JsonStore(path.join(root, 'state.json'), fsLike),
      fsLike,
      path.join(root, 'receipts'),
      () => new Date('2026-03-01T12:00:00Z'),
    );
    await store.initialize();
    const server = createServer(store);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('server address unavailable');
    const base = `http://127.0.0.1:${address.port}`;

    const add = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: '<Fern>',
        category: 'Shade',
        priceCents: 525,
        stock: 2,
        description: 'Soft **leaves**',
      }),
    });
    expect(add.status).toBe(201);
    const plant = (await add.json()) as { id: string };

    const search = await fetch(`${base}/api/items?q=fern`);
    expect(await search.json()).toHaveLength(1);

    const rating = await fetch(`${base}/api/items/${plant.id}/ratings`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 4 }),
    });
    expect(rating.status).toBe(200);

    const order = await fetch(`${base}/api/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ itemId: plant.id, quantity: 2 }),
    });
    expect(order.status).toBe(201);
    const receipt = await fetch(`${base}/api/orders/1/receipt`);
    const markdown = await receipt.text();
    expect(markdown).toContain('# Leaf & Pot Receipt');
    expect(markdown).toContain('Order ID:** 1');
    expect(markdown).toContain('**Quantity:** 2');
    expect(markdown).toContain('&lt;Fern&gt;');
    expect(markdown).toContain('$5.25');
    expect(markdown).toContain('$10.50');
    expect(markdown).toContain('2026-03-01T12:00:00Z');
    expect(markdown).toContain('Thank you for shopping at Leaf & Pot.');
    expect(markdown).not.toMatch(/undefined|null|NaN|\[object Object\]|\/tmp\/|\/home\//);

    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  it('starts empty for missing or corrupt JSON and renders missing optional fields', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-'));
    roots.push(root);
    await fs.writeFile(path.join(root, 'state.json'), '{broken', 'utf8');
    const fsLike = nodeFs();
    const store = new ShopStore(
      new JsonStore(path.join(root, 'state.json'), fsLike),
      fsLike,
      path.join(root, 'receipts'),
    );
    await store.initialize();
    await store.addPlant({ name: 'Aloe', category: 'Succulent', priceCents: 100, stock: 1 });
    const plant = await store.getPlant('P-1');
    expect(plant.description).toBeUndefined();
    const server = createServer(store);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('server address unavailable');
    const page = await fetch(`http://127.0.0.1:${address.port}/`);
    expect(await page.text()).toContain('Description: Not Found');
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  it('rejects duplicate names and overselling', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-'));
    roots.push(root);
    const fsLike = nodeFs();
    const store = new ShopStore(
      new JsonStore(path.join(root, 'state.json'), fsLike),
      fsLike,
      path.join(root, 'receipts'),
    );
    await store.addPlant({ name: 'Rose', category: 'Flower', priceCents: 200, stock: 1 });
    await expect(
      store.addPlant({ name: 'rose', category: 'Flower', priceCents: 300, stock: 1 }),
    ).rejects.toMatchObject({ reason: 'DUPLICATE' });
    await store.createOrder('P-1', 1);
    await expect(store.createOrder('P-1', 1)).rejects.toMatchObject({ reason: 'OUT_OF_STOCK' });
  });
});
