import { createProduct, normalizeCategory } from '../data/products';
import type { Product } from '../types';

export type CsvImportResult = { products: Product[]; skipped: number };

type Column = 'name' | 'brand' | 'category' | 'price' | 'size' | 'description' | 'image' | 'stock' | 'quantity';

const HEADER_ALIASES: Record<string, Column> = {
  name: 'name',
  'product name': 'name',
  'product title': 'name',
  product: 'name',
  title: 'name',
  item: 'name',
  brand: 'brand',
  'brand name': 'brand',
  category: 'category',
  'product category': 'category',
  department: 'category',
  type: 'category',
  price: 'price',
  'price ksh': 'price',
  'price (ksh)': 'price',
  'selling price': 'price',
  'unit price': 'price',
  amount: 'price',
  size: 'size',
  volume: 'size',
  weight: 'size',
  description: 'description',
  desc: 'description',
  details: 'description',
  image: 'image',
  'image url': 'image',
  photo: 'image',
  'photo url': 'image',
  picture: 'image',
  stock: 'stock',
  'in stock': 'stock',
  instock: 'stock',
  available: 'stock',
  quantity: 'quantity',
  qty: 'quantity',
};

const HEADERLESS_COLUMNS: Column[] = ['name', 'brand', 'category', 'price', 'size', 'description', 'image', 'stock'];
const OUT_OF_STOCK_VALUES = ['false', '0', 'no', 'n', 'out', 'out of stock', 'sold out'];

const normaliseHeader = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  const source = text.replace(/^\uFEFF/, '');
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const pushRow = () => {
    row.push(field);
    field = '';
    if (row.some((cell) => cell.trim() !== '')) rows.push(row);
    row = [];
  };

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (inQuotes) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[index + 1] === '\n') index += 1;
      pushRow();
    } else {
      field += char;
    }
  }
  if (field !== '' || row.length > 0) pushRow();

  return rows;
}

export function productsFromCsv(text: string): CsvImportResult {
  const rows = parseCsv(text);
  if (rows.length === 0) return { products: [], skipped: 0 };

  const mappedHeaders = rows[0].map((label) => HEADER_ALIASES[normaliseHeader(label)]);
  const hasHeader = mappedHeaders.some(Boolean);
  const columns = hasHeader ? mappedHeaders : HEADERLESS_COLUMNS;
  const dataRows = hasHeader ? rows.slice(1) : rows;

  const products: Product[] = [];
  let skipped = 0;

  dataRows.forEach((row, index) => {
    const record: Partial<Record<Column, string>> = {};
    columns.forEach((column, columnIndex) => {
      if (column && record[column] === undefined) record[column] = (row[columnIndex] ?? '').trim();
    });

    const name = record.name ?? '';
    const price = Number((record.price ?? '').replace(/[^0-9.]/g, ''));
    if (!name || !Number.isFinite(price) || price <= 0) {
      skipped += 1;
      return;
    }

    const rawImage = record.image ?? '';
    const image = /^(https?:\/\/|data:image\/)/i.test(rawImage) ? rawImage : undefined;
    const quantity = record.quantity ? Number(record.quantity) : undefined;
    const inStock =
      quantity !== undefined && Number.isFinite(quantity)
        ? quantity > 0
        : !OUT_OF_STOCK_VALUES.includes((record.stock ?? '').toLowerCase());

    products.push(
      createProduct({
        id: `csv-${Date.now()}-${index}`,
        name,
        brand: record.brand || 'Beauty On A Budget',
        category: normalizeCategory(record.category),
        price,
        size: record.size,
        description: record.description || 'Authentic beauty essential, now available at Beauty On A Budget.',
        image,
        stock: inStock,
        newArrival: true,
      }),
    );
  });

  return { products, skipped };
}
