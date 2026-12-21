import path from 'node:path';
import { AppError } from './errors.js';
import { emptyState, type ShopState } from './types.js';

export interface FileSystemLike {
  readFile(file: string, encoding: 'utf8'): Promise<string>;
  writeFile(file: string, data: string, encoding: 'utf8'): Promise<void>;
  rename(from: string, to: string): Promise<void>;
  mkdir(dir: string, options: { recursive: boolean }): Promise<unknown>;
}

export class JsonStore {
  constructor(
    private readonly file: string,
    private readonly fs: FileSystemLike,
  ) {}

  async load(): Promise<ShopState> {
    try {
      const raw = await this.fs.readFile(this.file, 'utf8');
      const value = JSON.parse(raw) as Partial<ShopState>;
      if (!Array.isArray(value.plants) || !Array.isArray(value.orders)) return emptyState();
      if (!Number.isSafeInteger(value.nextPlantId) || !Number.isSafeInteger(value.nextOrderId))
        return emptyState();
      return value as ShopState;
    } catch {
      return emptyState();
    }
  }

  async save(state: ShopState): Promise<void> {
    try {
      await this.fs.mkdir(path.dirname(this.file), { recursive: true });
      const temp = `${this.file}.tmp`;
      await this.fs.writeFile(temp, JSON.stringify(state, null, 2), 'utf8');
      await this.fs.rename(temp, this.file);
    } catch {
      throw new AppError('PERSISTENCE', 'Unable to save shop state');
    }
  }
}
