import { CURRENCIES, GIFT_TYPES, LIMITS, SIDES } from './constants.js';
import { isValidDateOnly, parseDateOnly, todayDateOnly } from './date.js';
import { normalizeAmount } from './currency.js';

function asTrimmedString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Validate and normalise a create/update gift payload.
 * Returns `{ data, errors }`; `errors` is null when the payload is valid.
 */
export function validateGiftPayload(body = {}) {
  const errors = {};

  const guestName = asTrimmedString(body.guestName);
  if (!guestName) {
    errors.guestName = 'សូមបញ្ចូលឈ្មោះភ្ញៀវ';
  } else if (guestName.length > LIMITS.guestName) {
    errors.guestName = `ឈ្មោះភ្ញៀវមិនអាចលើសពី ${LIMITS.guestName} តួអក្សរទេ`;
  }

  const giftType = GIFT_TYPES.includes(body.giftType) ? body.giftType : null;
  if (!giftType) errors.giftType = 'សូមជ្រើសរើសប្រភេទអំណោយឱ្យបានត្រឹមត្រូវ';

  const side = SIDES.includes(body.side) ? body.side : null;
  if (!side) errors.side = 'សូមជ្រើសរើសភាគីរបស់អំណោយឱ្យបានត្រឹមត្រូវ';

  const currency = CURRENCIES.includes(body.currency) ? body.currency : null;
  if (!currency) errors.currency = 'រូបិយប័ណ្ណមិនត្រឹមត្រូវ (គាំទ្រតែ KHR និង USD)';

  let amount = null;
  if (typeof body.amount === 'number') {
    amount = body.amount;
  } else if (typeof body.amount === 'string' && body.amount.trim() !== '') {
    amount = Number(body.amount.trim());
  }

  if (amount === null || !Number.isFinite(amount) || amount < 0) {
    errors.amount = 'សូមបញ្ចូលចំនួនទឹកប្រាក់ឱ្យបានត្រឹមត្រូវ';
  } else if (amount > LIMITS.maxAmount) {
    errors.amount = 'ចំនួនទឹកប្រាក់លើសពីកំណត់';
  } else {
    const normalized = normalizeAmount(amount, currency || 'KHR');
    if (giftType === 'cash' && normalized <= 0) {
      errors.amount = 'ចំណងដៃជាប្រាក់ត្រូវមានចំនួនធំជាង ០';
    }
  }

  let tableNumber = '';
  if (body.tableNumber !== undefined && body.tableNumber !== null) {
    if (typeof body.tableNumber !== 'string' && typeof body.tableNumber !== 'number') {
      errors.tableNumber = 'លេខតុមិនត្រឹមត្រូវ';
    } else {
      tableNumber = String(body.tableNumber).trim();
      if (tableNumber.length > LIMITS.tableNumber) {
        errors.tableNumber = `លេខតុមិនអាចលើសពី ${LIMITS.tableNumber} តួអក្សរទេ`;
      }
    }
  }

  const note = asTrimmedString(body.note);
  if (note.length > LIMITS.note) {
    errors.note = `កំណត់សម្គាល់មិនអាចលើសពី ${LIMITS.note} តួអក្សរទេ`;
  }

  let receivedAt = null;
  if (body.receivedAt === undefined || body.receivedAt === null) {
    receivedAt = parseDateOnly(todayDateOnly());
  } else {
    const rawDate = typeof body.receivedAt === 'string' ? body.receivedAt.trim() : '';
    if (!rawDate || !isValidDateOnly(rawDate)) {
      errors.receivedAt = 'សូមជ្រើសរើសកាលបរិច្ឆេទឱ្យបានត្រឹមត្រូវ';
    } else {
      receivedAt = parseDateOnly(rawDate);
    }
  }

  const hasErrors = Object.keys(errors).length > 0;
  const data = hasErrors
    ? null
    : {
        guestName,
        amount: normalizeAmount(amount, currency),
        currency,
        giftType,
        side,
        tableNumber,
        note,
        receivedAt,
      };

  return { data, errors: hasErrors ? errors : null };
}

/**
 * Validate and normalise the wedding settings payload.
 */
export function validateSettingsPayload(body = {}) {
  const errors = {};

  const coupleName1 = asTrimmedString(body.coupleName1);
  if (!coupleName1) errors.coupleName1 = 'សូមបញ្ចូលឈ្មោះកូនកំលោះ';
  else if (coupleName1.length > LIMITS.coupleName) {
    errors.coupleName1 = `ឈ្មោះមិនអាចលើសពី ${LIMITS.coupleName} តួអក្សរទេ`;
  }

  const coupleName2 = asTrimmedString(body.coupleName2);
  if (!coupleName2) errors.coupleName2 = 'សូមបញ្ចូលឈ្មោះកូនក្រមុំ';
  else if (coupleName2.length > LIMITS.coupleName) {
    errors.coupleName2 = `ឈ្មោះមិនអាចលើសពី ${LIMITS.coupleName} តួអក្សរទេ`;
  }

  let weddingDate = null;
  const rawWeddingDate = typeof body.weddingDate === 'string' ? body.weddingDate.trim() : '';
  if (!rawWeddingDate || !isValidDateOnly(rawWeddingDate)) {
    errors.weddingDate = 'សូមជ្រើសរើសកាលបរិច្ឆេទមង្គលការឱ្យបានត្រឹមត្រូវ';
  } else {
    weddingDate = parseDateOnly(rawWeddingDate);
  }

  const venue = asTrimmedString(body.venue);
  if (!venue) errors.venue = 'សូមបញ្ចូលទីតាំងរៀបចំមង្គលការ';
  else if (venue.length > LIMITS.venue) {
    errors.venue = `ទីតាំងមិនអាចលើសពី ${LIMITS.venue} តួអក្សរទេ`;
  }

  const baseCurrency = CURRENCIES.includes(body.baseCurrency) ? body.baseCurrency : null;
  if (!baseCurrency) errors.baseCurrency = 'រូបិយប័ណ្ណគោលមិនត្រឹមត្រូវ';

  const exchangeRate = typeof body.exchangeRate === 'number' ? body.exchangeRate : Number(body.exchangeRate);
  if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
    errors.exchangeRate = 'អត្រាប្តូរប្រាក់ត្រូវតែជាលេខធំជាង ០';
  } else if (exchangeRate > LIMITS.maxExchangeRate) {
    errors.exchangeRate = 'អត្រាប្តូរប្រាក់លើសពីកំណត់';
  }

  const hasErrors = Object.keys(errors).length > 0;
  const data = hasErrors
    ? null
    : {
        coupleName1,
        coupleName2,
        weddingDate,
        venue,
        baseCurrency,
        exchangeRate: Math.round(exchangeRate * 10000) / 10000,
      };

  return { data, errors: hasErrors ? errors : null };
}
