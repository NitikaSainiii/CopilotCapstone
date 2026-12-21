import fs from 'node:fs/promises';
import path from 'node:path';
import { JsonStore, type FileSystemLike } from './persistence.js';
import { createServer } from './server.js';
import { ShopStore } from './store.js';

const fileSystem: FileSystemLike = {
  readFile: (file, encoding) => fs.readFile(file, encoding),
  writeFile: (file, data, encoding) => fs.writeFile(file, data, encoding),
  rename: (from, to) => fs.rename(from, to),
  mkdir: (dir, options) => fs.mkdir(dir, options),
};

export const projectName = 'Leaf & Pot';

export async function startShop(port = 3000): Promise<{ close: () => Promise<void>; url: string }> {
  const dataFile = process.env.LEAF_POT_DATA_FILE
    ? path.resolve(process.env.LEAF_POT_DATA_FILE)
    : path.resolve('data/leaf-pot.json');
  const receiptsDir = path.resolve('data/receipts');
  const store = new ShopStore(new JsonStore(dataFile, fileSystem), fileSystem, receiptsDir);
  await store.initialize();
  const server = createServer(store);

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });

  const address = server.address();
  const actualPort = typeof address === 'object' && address ? address.port : port;
  return {
    url: `http://127.0.0.1:${actualPort}`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

const isEntryPoint =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isEntryPoint) {
  startShop(Number(process.env.PORT ?? 3000)).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown startup error';
    process.stderr.write(`Leaf & Pot failed to start: ${message}\n`);
    process.exitCode = 1;
  });
}
