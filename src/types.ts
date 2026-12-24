export interface Plant {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  description?: string;
  ratings: number[];
}

export interface PlantInput {
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  description?: string;
}

export interface Order {
  id: number;
  itemId: string;
  itemName: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  createdAt: string;
}

export interface ShopState {
  plants: Plant[];
  orders: Order[];
  nextPlantId: number;
  nextOrderId: number;
}

export const emptyState = (): ShopState => ({
  plants: [],
  orders: [],
  nextPlantId: 1,
  nextOrderId: 1,
});
