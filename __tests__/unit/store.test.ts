import { describe, expect, it } from 'vitest';
import { AppError } from '../../src/errors.js';
import { JsonStore, type FileSystemLike } from '../../src/persistence.js';
import { escapeMarkdownText, renderReceipt } from '../../src/receipt.js';
import { ShopStore } from '../../src/store.js';

function memoryFs(): FileSystemLike & { files: Map<string, string> } {
  const files = new Map<string, string>();
  return {
    files,
    readFile: async (file) => {
      const value = files.get(file);
      if (value === undefined) throw new Error('missing');
      return value;
    },
    writeFile: async (file, data) => {
      files.set(file, data);
    },
    rename: async (from, to) => {
      const value = files.get(from);
      if (value !== undefined) {
        files.delete(from);
        files.set(to, value);
      }
    },
    mkdir: async () => undefined,
  };
}

describe('ShopStore', () => {
  it('rejects duplicate names case-insensitively and validates search/rating', async () => {
    const fs = memoryFs();
    const store = new ShopStore(
      new JsonStore('/tmp/state.json', fs),
      fs,
      '/tmp/receipts',
      () => new Date('2026-01-02T03:04:05Z'),
    );
    await store.initialize();
    await store.addPlant({
      name: 'Monstera',
      category: 'Indoor',
      priceCents: 2500,
      stock: 3,
      description: 'Low light',
    });
    await expect(
      store.addPlant({ name: 'monstera', category: 'Indoor', priceCents: 2600, stock: 1 }),
    ).rejects.toMatchObject({ reason: 'DUPLICATE' });
    expect((await store.search('MON')).map((plant) => plant.name)).toEqual(['Monstera']);
    await store.addRating('P-1', 5);
    expect((await store.getPlant('P-1')).ratings).toEqual([5]);
  });

  it('serializes concurrent orders and prevents overselling', async () => {
    const fs = memoryFs();
    const store = new ShopStore(
      new JsonStore('/tmp/state.json', fs),
      fs,
      '/tmp/receipts',
      () => new Date('2026-01-02T03:04:05Z'),
    );
    await store.addPlant({ name: 'Fern', category: 'Shade', priceCents: 999, stock: 1 });
    await Promise.allSettled([store.createOrder('P-1', 1), store.createOrder('P-1', 1)]);
    expect((await store.getPlant('P-1')).stock).toBe(0);
  });

  it('does not commit an order when persistence fails', async () => {
    const fs = memoryFs();
    let failStateSave = false;
    const persistenceFs: FileSystemLike = {
      ...fs,
      writeFile: async (file, data, encoding) => {
        if (failStateSave && file === '/tmp/state.json.tmp') throw new Error('disk full');
        await fs.writeFile(file, data, encoding);
      },
    };
    const store = new ShopStore(
      new JsonStore('/tmp/state.json', persistenceFs),
      fs,
      '/tmp/receipts',
    );
    await store.addPlant({ name: 'Fern', category: 'Shade', priceCents: 999, stock: 2 });
    failStateSave = true;

    await expect(store.createOrder('P-1', 1)).rejects.toMatchObject({ reason: 'PERSISTENCE' });
    expect((await store.getPlant('P-1')).stock).toBe(2);
    await expect(store.getOrder(1)).rejects.toMatchObject({ reason: 'NOT_FOUND' });
    expect([...fs.files.keys()].some((file) => /receipts[\\/]1\.md$/.test(file))).toBe(true);
  });

  it('does not commit an order when receipt writing fails', async () => {
    const fs = memoryFs();
    let failReceiptWrite = false;
    const receiptFs: FileSystemLike = {
      ...fs,
      writeFile: async (file, data, encoding) => {
        if (failReceiptWrite && /receipts[\\/]1\.md$/.test(file))
          throw new Error('receipt disk full');
        await fs.writeFile(file, data, encoding);
      },
    };
    const store = new ShopStore(new JsonStore('/tmp/state.json', fs), receiptFs, '/tmp/receipts');
    await store.addPlant({ name: 'Fern', category: 'Shade', priceCents: 999, stock: 2 });
    failReceiptWrite = true;

    await expect(store.createOrder('P-1', 1)).rejects.toThrow('receipt disk full');
    expect((await store.getPlant('P-1')).stock).toBe(2);
    await expect(store.getOrder(1)).rejects.toMatchObject({ reason: 'NOT_FOUND' });
  });

  it('rejects unsafe totals from persisted plant data without changing stock', async () => {
    const fs = memoryFs();
    fs.files.set(
      '/tmp/state.json',
      JSON.stringify({
        plants: [
          {
            id: 'P-1',
            name: 'Fern',
            category: 'Shade',
            priceCents: Number.MAX_SAFE_INTEGER,
            stock: 2,
            ratings: [],
          },
        ],
        orders: [],
        nextPlantId: 2,
        nextOrderId: 1,
      }),
    );
    const store = new ShopStore(new JsonStore('/tmp/state.json', fs), fs, '/tmp/receipts');

    await expect(store.createOrder('P-1', 2)).rejects.toMatchObject({ reason: 'VALIDATION' });
    expect((await store.getPlant('P-1')).stock).toBe(2);
  });

  it('renders safe receipt content and missing descriptions', () => {
    const order = {
      id: 7,
      itemId: 'P-1',
      itemName: 'Fern _#_',
      quantity: 2,
      unitPriceCents: 525,
      totalCents: 1050,
      createdAt: '2026-01-02T03:04:05Z',
    };
    const receipt = renderReceipt(order);
    expect(receipt).toContain('7');
    expect(receipt).toContain('Fern \\_\\#\\_');
    expect(receipt).toContain('$10.50');
    expect(receipt).not.toMatch(/undefined|null|NaN|\[object Object\]/);
    expect(escapeMarkdownText('<script>')).toBe('&lt;script&gt;');
    expect(renderReceipt({ ...order, itemName: '' })).toContain('**Item:** Not Found');
  });

  it('reports missing plants and invalid ratings', async () => {
    const fs = memoryFs();
    const store = new ShopStore(new JsonStore('/tmp/state.json', fs), fs, '/tmp/receipts');
    await expect(store.getPlant('missing')).rejects.toBeInstanceOf(AppError);
    await expect(store.addRating('missing', 3)).rejects.toMatchObject({ reason: 'NOT_FOUND' });
  });
});
