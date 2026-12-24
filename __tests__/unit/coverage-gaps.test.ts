import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { JsonStore, type FileSystemLike } from '../../src/persistence.js';
import { receiptPath, renderReceipt } from '../../src/receipt.js';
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

describe('coverage gaps', () => {
  it('covers receipt escaping and invalid receipt paths', () => {
    const receipt = renderReceipt({
      id: 3,
      itemId: 'P-3',
      itemName: '<Fern> & *Plant*',
      quantity: 2,
      unitPriceCents: 100,
      totalCents: 200,
      createdAt: '2026-01-01T00:00:00Z',
    });
    expect(receipt).toContain('&lt;Fern&gt;');
    expect(receipt).toContain('\\*Plant\\*');
    expect(receiptPath('/receipts', 3)).toBe(path.join('/receipts', '3.md'));
    expect(() => receiptPath('/receipts', 0)).toThrow('Invalid receipt order ID');
  });

  it('covers search, HTML, form, rating and receipt fallback routes', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-gaps-'));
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

    expect((await fetch(`${base}/`)).status).toBe(200);
    expect((await fetch(`${base}/search?q=fern`)).status).toBe(200);
    expect((await fetch(`${base}/search`)).status).toBe(200);
    expect((await fetch(`${base}/api/items?q=none`)).status).toBe(200);
    expect((await fetch(`${base}/api/items`)).status).toBe(200);

    const emptyBody = await fetch(`${base}/api/items`, { method: 'POST' });
    expect(emptyBody.status).toBe(400);

    const add = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: '<Fern>',
        category: 'S&de',
        priceCents: 525,
        stock: 2,
        description: '<soft leaves>',
      }),
    });
    expect(add.status).toBe(201);

    const plant = (await add.json()) as { id: string };
    expect((await fetch(`${base}/search?q=<Fern>`)).status).toBe(200);

    const rating = await fetch(`${base}/api/items/${plant.id}/ratings`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 1 }),
    });
    expect(rating.status).toBe(200);
    const inventory = await fetch(`${base}/`);
    const inventoryHtml = await inventory.text();
    expect(inventoryHtml).toContain('&lt;soft leaves&gt;');
    expect(inventoryHtml).toContain('Rating: 1.0');

    const formAdd = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        name: 'Daisy',
        category: 'Flower',
        priceCents: '100',
        stock: '1',
      }),
    });
    expect(formAdd.redirected).toBe(true);

    const order = await fetch(`${base}/api/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ itemId: plant.id, quantity: 1 }),
    });
    expect(order.status).toBe(201);

    const receiptFile = receiptPath(path.join(root, 'receipts'), 1);
    await fs.rm(receiptFile, { force: true });
    const receipt = await fetch(`${base}/api/orders/1/receipt`);
    expect(receipt.status).toBe(200);

    const invalidItem = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: '', category: '', priceCents: -1, stock: -1 }),
    });
    expect(invalidItem.status).toBe(400);

    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  it('covers store receipt and missing order fallbacks', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'leaf-pot-store-gaps-'));
    roots.push(root);
    const fsLike = nodeFs();
    const store = new ShopStore(
      new JsonStore(path.join(root, 'state.json'), fsLike),
      fsLike,
      path.join(root, 'receipts'),
    );
    await store.initialize();
    await expect(store.getOrder(999)).rejects.toMatchObject({ reason: 'NOT_FOUND' });
    await expect(store.createOrder('missing', 0)).rejects.toMatchObject({ reason: 'VALIDATION' });
  });
});
