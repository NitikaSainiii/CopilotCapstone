import { describe, expect, it } from 'vitest';
import { JsonStore, type FileSystemLike } from '../../src/persistence.js';

function fsWith(
  initial: string | undefined,
): FileSystemLike & { data: Map<string, string>; failSave: boolean } {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set('/state.json', initial);
  const fake = {
    data,
    failSave: false,
    readFile: async (file: string) => {
      const value = data.get(file);
      if (value === undefined) throw new Error('missing');
      return value;
    },
    writeFile: async (file: string, value: string) => {
      if (fake.failSave) throw new Error('write failed');
      data.set(file, value);
    },
    rename: async (from: string, to: string) => {
      const value = data.get(from);
      if (value !== undefined) {
        data.delete(from);
        data.set(to, value);
      }
    },
    mkdir: async () => undefined,
  };
  return fake;
}

describe('JsonStore', () => {
  it('returns empty state for missing or malformed state', async () => {
    const fs = fsWith('{broken');
    expect((await new JsonStore('/state.json', fs).load()).plants).toEqual([]);
  });

  it('rejects invalid shape and handles valid state', async () => {
    const fs = fsWith('{"plants":[],"orders":[],"nextPlantId":1,"nextOrderId":1}');
    const state = await new JsonStore('/state.json', fs).load();
    expect(state.nextPlantId).toBe(1);
  });

  it('returns empty state when persisted collections or sequence values are invalid', async () => {
    const invalidPlants = fsWith('{"plants":{},"orders":[],"nextPlantId":1,"nextOrderId":1}');
    const invalidSequence = fsWith('{"plants":[],"orders":[],"nextPlantId":0.5,"nextOrderId":1}');

    expect((await new JsonStore('/state.json', invalidPlants).load()).plants).toEqual([]);
    expect((await new JsonStore('/state.json', invalidSequence).load()).orders).toEqual([]);
  });

  it('wraps persistence write failures', async () => {
    const fs = fsWith(undefined);
    fs.failSave = true;
    await expect(
      new JsonStore('/state.json', fs).save({
        plants: [],
        orders: [],
        nextPlantId: 1,
        nextOrderId: 1,
      }),
    ).rejects.toMatchObject({ reason: 'PERSISTENCE' });
  });
});
