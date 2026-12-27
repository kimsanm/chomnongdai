import { Router } from 'express';
import {
  CURRENCIES,
  GIFT_TYPES,
  GIFT_TYPE_LABELS,
  SIDES,
  SIDE_LABELS,
  SORT_OPTIONS,
} from '../utils/constants.js';
import { escapeRegex, csvCell } from '../utils/text.js';
import { baseAmountExpression, toBaseAmount } from '../utils/currency.js';
import { toDateOnly, todayDateOnly } from '../utils/date.js';
import { validateGiftPayload } from '../utils/validation.js';
import { serializeGift } from '../utils/serializers.js';
import { getOrCreateSettings } from '../services/settingsService.js';
import { Gift } from '../models/Gift.js';
import { Settings, SETTINGS_KEY } from '../models/Settings.js';

const router = Router();

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 50;
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

const SORT_SPECS = {
  newest: { receivedAt: -1, createdAt: -1, _id: -1 },
  oldest: { receivedAt: 1, createdAt: 1, _id: 1 },
  amount_desc: { baseAmount: -1, receivedAt: -1, _id: -1 },
  amount_asc: { baseAmount: 1, receivedAt: -1, _id: -1 },
  name_asc: { guestName: 1, _id: 1 },
};

function firstString(value) {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : '';
  return typeof value === 'string' ? value : '';
}

function toPositiveInt(value, fallback) {
  const n = Number.parseInt(firstString(value), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function parseListQuery(query = {}) {
  const search = firstString(query.search).trim().slice(0, 100);
  const side = SIDES.includes(firstString(query.side)) ? firstString(query.side) : '';
  const giftType = GIFT_TYPES.includes(firstString(query.giftType)) ? firstString(query.giftType) : '';
  const currency = CURRENCIES.includes(firstString(query.currency)) ? firstString(query.currency) : '';
  const sort = SORT_OPTIONS.includes(firstString(query.sort)) ? firstString(query.sort) : 'newest';

  const filter = {};
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ guestName: rx }, { note: rx }, { tableNumber: rx }];
  }
  if (side) filter.side = side;
  if (giftType) filter.giftType = giftType;
  if (currency) filter.currency = currency;

  const page = Math.min(toPositiveInt(query.page, 1), 100000);
  const limit = Math.min(toPositiveInt(query.limit, DEFAULT_LIMIT), MAX_LIMIT);

  return { filter, sort, sortSpec: SORT_SPECS[sort], page, limit, search, side, giftType, currency };
}

function notFound(res) {
  return res.status(404).json({ message: 'រកមិនឃើញចំណងដៃនេះទេ (អាចត្រូវបានលុបរួចហើយ)' });
}

function validationError(res, errors) {
  return res.status(400).json({
    message: 'សូមពិនិត្យទិន្នន័យឡើងវិញ',
    errors,
  });
}

/* ------------------------------- CSV export ------------------------------- */

router.get('/export', async (req, res) => {
  const { filter, sortSpec } = parseListQuery(req.query);
  const settings = await getOrCreateSettings();
  const gifts = await Gift.find(filter).sort(sortSpec).lean();

  const header = [
    'ល.រ',
    'ឈ្មោះភ្ញៀវ',
    'ប្រភេទអំណោយ',
    `ចំនួនទឹកប្រាក់ (${settings.baseCurrency})`,
    'រូបិយប័ណ្ណដើម',
    'ចំនួនទឹកប្រាក់ដើម',
    'ភាគី',
    'លេខតុ',
    'កាលបរិច្ឆេទ',
    'កំណត់សម្គាល់',
  ];

  const rows = gifts.map((gift, index) => {
    const values = [
      index + 1,
      gift.guestName,
      GIFT_TYPE_LABELS[gift.giftType] || gift.giftType,
      toBaseAmount(gift.amount, gift.currency, settings.baseCurrency, settings.exchangeRate),
      gift.currency,
      gift.amount,
      SIDE_LABELS[gift.side] || gift.side,
      gift.tableNumber || '',
      toDateOnly(gift.receivedAt),
      gift.note || '',
    ];
    return values.map(csvCell).join(',');
  });

  const csv = `\uFEFF${[header.map(csvCell).join(','), ...rows].join('\r\n')}\r\n`;
  const filename = `chomlong-dai_${todayDateOnly()}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Cache-Control', 'no-store');
  return res.send(csv);
});

/* ---------------------------------- List ---------------------------------- */

router.get('/', async (req, res) => {
  const { filter, sort, sortSpec, page, limit, search, side, giftType, currency } = parseListQuery(req.query);
  const settings = await getOrCreateSettings();

  const total = await Gift.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);

  let items = [];
  if (total > 0) {
    const docs = await Gift.aggregate([
      { $match: filter },
      { $addFields: { baseAmount: baseAmountExpression(settings.baseCurrency, settings.exchangeRate) } },
      { $sort: sortSpec },
      { $skip: (safePage - 1) * limit },
      { $limit: limit },
    ]);

    items = docs.map((doc) =>
      serializeGift(doc, {
        baseCurrency: settings.baseCurrency,
        exchangeRate: settings.exchangeRate,
        includeBase: true,
      }),
    );
  }

  return res.json({
    items,
    pagination: { page: safePage, limit, total, totalPages },
    filters: { search, side, giftType, currency, sort },
  });
});

/* ------------------------------ Clear all data ----------------------------- */

router.delete('/', async (req, res) => {
  const result = await Gift.deleteMany({});
  await Settings.updateOne({ key: SETTINGS_KEY }, { $set: { isDemo: false } });
  return res.json({
    message: 'បានលុបចំណងដៃទាំងអស់ដោយជោគជ័យ',
    deletedCount: result.deletedCount,
  });
});

/* --------------------------------- Create --------------------------------- */

router.post('/', async (req, res) => {
  const { data, errors } = validateGiftPayload(req.body);
  if (errors) return validationError(res, errors);

  const gift = await Gift.create(data);
  const settings = await getOrCreateSettings();

  return res.status(201).json({
    message: 'បានបន្ថែមចំណងដៃដោយជោគជ័យ',
    gift: serializeGift(gift, {
      baseCurrency: settings.baseCurrency,
      exchangeRate: settings.exchangeRate,
      includeBase: true,
    }),
  });
});

/* ---------------------------------- Read ---------------------------------- */

router.get('/:id', async (req, res) => {
  if (!OBJECT_ID_RE.test(req.params.id)) return notFound(res);

  const gift = await Gift.findById(req.params.id);
  if (!gift) return notFound(res);

  const settings = await getOrCreateSettings();
  return res.json({
    gift: serializeGift(gift, {
      baseCurrency: settings.baseCurrency,
      exchangeRate: settings.exchangeRate,
      includeBase: true,
    }),
  });
});

/* --------------------------------- Update --------------------------------- */

router.put('/:id', async (req, res) => {
  if (!OBJECT_ID_RE.test(req.params.id)) return notFound(res);

  const { data, errors } = validateGiftPayload(req.body);
  if (errors) return validationError(res, errors);

  const gift = await Gift.findById(req.params.id);
  if (!gift) return notFound(res);

  Object.assign(gift, data);
  await gift.save();

  const settings = await getOrCreateSettings();
  return res.json({
    message: 'បានកែប្រែចំណងដៃដោយជោគជ័យ',
    gift: serializeGift(gift, {
      baseCurrency: settings.baseCurrency,
      exchangeRate: settings.exchangeRate,
      includeBase: true,
    }),
  });
});

/* --------------------------------- Delete --------------------------------- */

router.delete('/:id', async (req, res) => {
  if (!OBJECT_ID_RE.test(req.params.id)) return notFound(res);

  const gift = await Gift.findByIdAndDelete(req.params.id);
  if (!gift) return notFound(res);

  return res.json({
    message: 'បានលុបចំណងដៃដោយជោគជ័យ',
    id: req.params.id,
  });
});

export default router;
