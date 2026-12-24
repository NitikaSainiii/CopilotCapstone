import http, { type IncomingMessage, type ServerResponse } from 'node:http';
import { AppError } from './errors.js';
import { ShopStore } from './store.js';
import { moneyToString } from './validation.js';
import type { PlantInput } from './types.js';

const MAX_BODY_BYTES = 1_048_576;

class PayloadTooLargeError extends Error {}

export function escapeHtml(value: string): string {
  return value.replace(
    /[&<>'"]/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;',
      })[character] ?? character,
  );
}

async function bodyJson(request: IncomingMessage): Promise<Record<string, unknown>> {
  const contentLength = Number(request.headers['content-length']);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES)
    throw new PayloadTooLargeError();

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buffer.length;
    if (totalBytes > MAX_BODY_BYTES) throw new PayloadTooLargeError();
    chunks.push(buffer);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  const contentType = request.headers['content-type'] ?? '';
  if (contentType.includes('application/json')) return JSON.parse(text) as Record<string, unknown>;
  if (contentType.includes('application/x-www-form-urlencoded')) {
    return Object.fromEntries(new URLSearchParams(text));
  }
  return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

function sendJson(response: ServerResponse, status: number, value: unknown): void {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(value));
}

function page(title: string, body: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head><body><main><h1>Leaf &amp; Pot</h1>${body}</main></body></html>`;
}

function statusFor(error: AppError): number {
  switch (error.reason) {
    case 'VALIDATION':
      return 400;
    case 'DUPLICATE':
      return 409;
    case 'NOT_FOUND':
      return 404;
    case 'OUT_OF_STOCK':
      return 409;
    case 'PERSISTENCE':
      return 500;
  }
}

export function createServer(store: ShopStore): http.Server {
  return http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', 'http://localhost');
      const method = request.method ?? 'GET';

      if (method === 'GET' && url.pathname === '/') {
        const plants = await store.search();
        const rows = plants
          .map((plant) => {
            const description = plant.description ? escapeHtml(plant.description) : 'Not Found';
            const average = plant.ratings.length
              ? (
                  plant.ratings.reduce((sum, value) => sum + value, 0) / plant.ratings.length
                ).toFixed(1)
              : 'No ratings yet';
            return `<li><strong>${escapeHtml(plant.name)}</strong> â€” ${escapeHtml(plant.category)} â€” ${escapeHtml(moneyToString(plant.priceCents))} â€” stock ${plant.stock}<br>Description: ${description}<br>Rating: ${escapeHtml(average)}</li>`;
          })
          .join('');
        const body = `<p><a href="/search">Search plants</a></p><form method="post" action="/api/items"><label>Name <input name="name" required></label><label>Category <input name="category" required></label><label>Price cents <input name="priceCents" type="number" min="0" required></label><label>Stock <input name="stock" type="number" min="0" required></label><label>Description <textarea name="description"></textarea></label><button>Add plant</button></form><h2>Inventory</h2>${plants.length ? `<ul>${rows}</ul>` : '<p>No plants found</p>'}`;
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(page('Add plants', body));
        return;
      }

      if (method === 'GET' && url.pathname === '/search') {
        const query = url.searchParams.get('q') ?? '';
        const plants = await store.search(query);
        const rows = plants
          .map(
            (plant) =>
              `<li>${escapeHtml(plant.name)} â€” ${escapeHtml(plant.category)} â€” ${escapeHtml(plant.description ?? 'Not Found')} â€” ${escapeHtml(moneyToString(plant.priceCents))} â€” stock ${plant.stock}</li>`,
          )
          .join('');
        const body = `<p><a href="/">Inventory</a></p><form><label>Search <input name="q" value="${escapeHtml(query)}"></label><button>Search</button></form>${plants.length ? `<ul>${rows}</ul>` : '<p>No plants found</p>'}`;
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(page('Search plants', body));
        return;
      }

      if (method === 'POST' && url.pathname === '/api/items') {
        const body = await bodyJson(request);
        const input: PlantInput = {
          name: String(body.name ?? ''),
          category: String(body.category ?? ''),
          priceCents: body.priceCents === undefined ? Number.NaN : Number(body.priceCents),
          stock: body.stock === undefined ? Number.NaN : Number(body.stock),
        };
        if (typeof body.description === 'string') input.description = body.description;
        const plant = await store.addPlant(input);
        if ((request.headers['content-type'] ?? '').includes('application/x-www-form-urlencoded')) {
          response.writeHead(303, { location: '/' });
          response.end();
        } else sendJson(response, 201, plant);
        return;
      }

      if (method === 'GET' && url.pathname === '/api/items') {
        sendJson(response, 200, await store.search(url.searchParams.get('q') ?? ''));
        return;
      }

      if (method === 'POST' && url.pathname === '/api/orders') {
        const body = await bodyJson(request);
        const order = await store.createOrder(String(body.itemId ?? ''), Number(body.quantity));
        sendJson(response, 201, order);
        return;
      }

      const ratingMatch = /^\/api\/items\/([^/]+)\/ratings$/.exec(url.pathname);
      if (method === 'POST' && ratingMatch?.[1]) {
        const body = await bodyJson(request);
        const plant = await store.addRating(
          decodeURIComponent(ratingMatch[1]),
          Number(body.rating),
        );
        sendJson(response, 200, plant);
        return;
      }

      const receiptMatch = /^\/api\/orders\/([0-9]+)\/receipt$/.exec(url.pathname);
      if (method === 'GET' && receiptMatch?.[1]) {
        const receipt = await store.getReceipt(Number(receiptMatch[1]));
        response.writeHead(200, { 'content-type': 'text/markdown; charset=utf-8' });
        response.end(receipt);
        return;
      }

      sendJson(response, 404, { error: 'Not Found' });
    } catch (error) {
      if (error instanceof AppError) sendJson(response, statusFor(error), { error: error.message });
      else if (error instanceof PayloadTooLargeError)
        sendJson(response, 413, { error: 'Request body is too large' });
      else if (error instanceof SyntaxError) sendJson(response, 400, { error: 'Invalid JSON' });
      else sendJson(response, 500, { error: 'Internal server error' });
    }
  });
}
