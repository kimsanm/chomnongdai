import { toDateOnly } from './date.js';
import { normalizeAmount } from './currency.js';

export function serializeSettings(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: String(obj._id),
    coupleName1: obj.coupleName1,
    coupleName2: obj.coupleName2,
    weddingDate: toDateOnly(obj.weddingDate),
    venue: obj.venue,
    baseCurrency: obj.baseCurrency,
    exchangeRate: obj.exchangeRate,
    isDemo: Boolean(obj.isDemo),
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt).toISOString() : null,
  };
}

export function serializeGift(doc, { baseCurrency, exchangeRate, includeBase = false } = {}) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const serialized = {
    id: String(obj._id),
    guestName: obj.guestName,
    amount: obj.amount,
    currency: obj.currency,
    giftType: obj.giftType,
    side: obj.side,
    tableNumber: obj.tableNumber || '',
    note: obj.note || '',
    receivedAt: toDateOnly(obj.receivedAt),
    createdAt: obj.createdAt ? new Date(obj.createdAt).toISOString() : null,
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt).toISOString() : null,
  };

  if (includeBase && baseCurrency) {
    const raw = typeof obj.baseAmount === 'number'
      ? obj.baseAmount
      : obj.currency === baseCurrency
        ? obj.amount
        : baseCurrency === 'KHR'
          ? obj.amount * exchangeRate
          : obj.amount / exchangeRate;
    serialized.baseAmount = normalizeAmount(raw, baseCurrency);
  }

  return serialized;
}
