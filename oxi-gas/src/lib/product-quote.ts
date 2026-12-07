import type { Product } from './models.ts';

const latheProductCodes = new Set(['HYG011', 'BITS11', 'BITS1100130', 'TORN11']);

export function requiresQuoteMeasurements(product: Pick<Product, 'code' | 'custom_fields'>) {
  return latheProductCodes.has(product.code.toUpperCase()) && product.custom_fields.length > 0;
}

export function quoteFieldLines(product: Pick<Product, 'custom_fields'>, fields: Record<string, string> = {}) {
  return product.custom_fields.flatMap(field => {
    const value = fields[field.key]?.trim();
    return value ? [`${field.label}: ${value}`] : [];
  });
}

export function hasIncompleteQuoteMeasurements(product: Pick<Product, 'code' | 'custom_fields'>, fields: Record<string, string> = {}) {
  return requiresQuoteMeasurements(product) && product.custom_fields.some(field => !fields[field.key]?.trim());
}
