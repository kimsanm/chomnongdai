import { Gift } from '../models/Gift.js';
import { GIFT_TYPES, SIDES } from '../utils/constants.js';
import { baseAmountExpression, normalizeAmount } from '../utils/currency.js';
import { serializeGift } from '../utils/serializers.js';

function emptyBucket() {
  return { count: 0, totalBase: 0 };
}

/**
 * Build all dashboard statistics with a single MongoDB aggregation pipeline.
 * Every monetary total is normalised into the wedding's base currency.
 */
export async function buildStats(settings) {
  const { baseCurrency, exchangeRate } = settings;

  const [result] = await Gift.aggregate([
    {
      $addFields: {
        baseAmount: baseAmountExpression(baseCurrency, exchangeRate),
      },
    },
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalBase: { $sum: '$baseAmount' },
              giftCount: { $sum: 1 },
            },
          },
        ],
        byCurrency: [
          {
            $group: {
              _id: '$currency',
              count: { $sum: 1 },
              amount: { $sum: '$amount' },
              totalBase: { $sum: '$baseAmount' },
            },
          },
        ],
        bySide: [
          {
            $group: {
              _id: '$side',
              count: { $sum: 1 },
              totalBase: { $sum: '$baseAmount' },
            },
          },
        ],
        byType: [
          {
            $group: {
              _id: '$giftType',
              count: { $sum: 1 },
              totalBase: { $sum: '$baseAmount' },
            },
          },
        ],
        topGifts: [
          { $sort: { baseAmount: -1, receivedAt: -1, _id: -1 } },
          { $limit: 5 },
        ],
        recentGifts: [
          { $sort: { createdAt: -1, _id: -1 } },
          { $limit: 5 },
        ],
      },
    },
  ]);

  const totalsRow = result?.totals?.[0] || { totalBase: 0, giftCount: 0 };
  const giftCount = totalsRow.giftCount || 0;
  const totalBase = normalizeAmount(totalsRow.totalBase, baseCurrency);

  const bySide = Object.fromEntries(SIDES.map((side) => [side, emptyBucket()]));
  for (const row of result?.bySide || []) {
    if (bySide[row._id]) {
      bySide[row._id] = {
        count: row.count,
        totalBase: normalizeAmount(row.totalBase, baseCurrency),
      };
    }
  }

  const byType = Object.fromEntries(GIFT_TYPES.map((type) => [type, emptyBucket()]));
  for (const row of result?.byType || []) {
    if (byType[row._id]) {
      byType[row._id] = {
        count: row.count,
        totalBase: normalizeAmount(row.totalBase, baseCurrency),
      };
    }
  }

  const currencies = {
    KHR: { count: 0, amount: 0 },
    USD: { count: 0, amount: 0 },
  };
  for (const row of result?.byCurrency || []) {
    if (currencies[row._id]) {
      currencies[row._id] = {
        count: row.count,
        amount: normalizeAmount(row.amount, row._id),
      };
    }
  }

  const serializeWithBase = (doc) =>
    serializeGift(doc, { baseCurrency, exchangeRate, includeBase: true });

  return {
    baseCurrency,
    exchangeRate,
    giftCount,
    totals: {
      base: totalBase,
      khr: currencies.KHR,
      usd: currencies.USD,
    },
    averageBase: giftCount > 0 ? normalizeAmount(totalsRow.totalBase / giftCount, baseCurrency) : 0,
    bySide,
    byType,
    topGifts: (result?.topGifts || []).map(serializeWithBase),
    recentGifts: (result?.recentGifts || []).map(serializeWithBase),
  };
}
