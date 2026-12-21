import path from 'node:path';
import { AppError } from './errors.js';
import { JsonStore, type FileSystemLike } from './persistence.js';
import { receiptPath, renderReceipt } from './receipt.js';
import { optionalText, requireInteger, requireText } from './validation.js';
import type { Plant, PlantInput, ShopState, Order } from './types.js';

export class ShopStore {
  private statePromise: Promise<ShopState>;
  private mutationQueue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly persistence: JsonStore,
    private readonly fs: FileSystemLike,
    private readonly receiptsDir: string,
    private readonly now: () => Date = () => new Date(),
  ) {
    this.statePromise = persistence.load();
  }

  async initialize(): Promise<void> {
    await this.statePromise;
  }

  private async mutate<T>(operation: (state: ShopState) => T | Promise<T>): Promise<T> {
    const run = async () => {
      const state = structuredClone(await this.statePromise);
      const result = await operation(state);
      await this.persistence.save(state);
      this.statePromise = Promise.resolve(state);
      return result;
    };
    const result = this.mutationQueue.then(run, run);
    this.mutationQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async addPlant(input: PlantInput): Promise<Plant> {
    const name = requireText(input.name, 'name', 80);
    const category = requireText(input.category, 'category', 40);
    const priceCents = requireInteger(input.priceCents, 'priceCents', 0, 1_000_000_000);
    const stock = requireInteger(input.stock, 'stock', 0, 1_000_000);
    const description = optionalText(input.description, 'description', 500);

    return this.mutate((state) => {
      if (
        state.plants.some((plant) => plant.name.toLocaleLowerCase() === name.toLocaleLowerCase())
      ) {
        throw new AppError('DUPLICATE', 'A plant with this name already exists');
      }
      const plant: Plant = {
        id: `P-${state.nextPlantId}`,
        name,
        category,
        priceCents,
        stock,
        ratings: [],
      };
      if (description !== undefined) plant.description = description;
      state.plants.push(plant);
      state.nextPlantId += 1;
      return plant;
    });
  }

  async search(query = ''): Promise<Plant[]> {
    const state = await this.statePromise;
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return [...state.plants];
    return state.plants.filter(
      (plant) =>
        plant.name.toLocaleLowerCase().includes(needle) ||
        plant.category.toLocaleLowerCase().includes(needle),
    );
  }

  async getPlant(id: string): Promise<Plant> {
    const plant = (await this.statePromise).plants.find((item) => item.id === id);
    if (!plant) throw new AppError('NOT_FOUND', 'Plant not found');
    return plant;
  }

  async addRating(id: string, rating: number): Promise<Plant> {
    const value = requireInteger(rating, 'rating', 1, 5);
    return this.mutate((state) => {
      const plant = state.plants.find((item) => item.id === id);
      if (!plant) throw new AppError('NOT_FOUND', 'Plant not found');
      plant.ratings.push(value);
      return plant;
    });
  }

  async createOrder(itemId: string, quantity: number): Promise<Order> {
    const amount = requireInteger(quantity, 'quantity', 1, 1_000_000);
    return this.mutate(async (state) => {
      const plant = state.plants.find((item) => item.id === itemId);
      if (!plant) throw new AppError('NOT_FOUND', 'Plant not found');
      if (plant.stock < amount) throw new AppError('OUT_OF_STOCK', 'Insufficient stock');
      plant.stock -= amount;
      const order: Order = {
        id: state.nextOrderId,
        itemId,
        itemName: plant.name,
        quantity: amount,
        unitPriceCents: plant.priceCents,
        totalCents: plant.priceCents * amount,
        createdAt: this.now().toISOString().replace('.000Z', 'Z'),
      };
      if (!Number.isSafeInteger(order.totalCents))
        throw new AppError('VALIDATION', 'Order total is outside safe integer range');
      state.orders.push(order);
      state.nextOrderId += 1;
      await this.fs.mkdir(this.receiptsDir, { recursive: true });
      await this.fs.writeFile(
        receiptPath(this.receiptsDir, order.id),
        renderReceipt(order),
        'utf8',
      );
      return order;
    });
  }

  async getOrder(id: number): Promise<Order> {
    const order = (await this.statePromise).orders.find((item) => item.id === id);
    if (!order) throw new AppError('NOT_FOUND', 'Order not found');
    return order;
  }

  async getReceipt(id: number): Promise<string> {
    const order = await this.getOrder(id);
    const file = receiptPath(this.receiptsDir, id);
    try {
      return await this.fs.readFile(file, 'utf8');
    } catch {
      await this.fs.mkdir(path.dirname(file), { recursive: true });
      await this.fs.writeFile(file, renderReceipt(order), 'utf8');
      return renderReceipt(order);
    }
  }
}
