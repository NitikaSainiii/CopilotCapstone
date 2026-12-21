import path from 'node:path';
import type { Order } from './types.js';
import { moneyToString } from './validation.js';

export function escapeMarkdownText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/[\\`*_{}[\]()#+\-.!|]/g, (character) => `\\${character}`);
}

export function renderReceipt(order: Order): string {
  const lines = [
    '# Leaf & Pot Receipt',
    '',
    `**Order ID:** ${order.id}`,
    `**Item:** ${escapeMarkdownText(order.itemName || 'Not Found')}`,
    `**Quantity:** ${order.quantity}`,
    `**Unit Price:** ${moneyToString(order.unitPriceCents)}`,
    `**Total:** ${moneyToString(order.totalCents)}`,
    `**Timestamp:** ${order.createdAt}`,
    '',
  ];
  return `${lines.join('\n')}Thank you for shopping at Leaf & Pot.\n`;
}

export function receiptPath(receiptsDir: string, orderId: number): string {
  if (!Number.isSafeInteger(orderId) || orderId < 1) throw new Error('Invalid receipt order ID');
  return path.join(receiptsDir, `${orderId}.md`);
}
