/** Round a money value to the smallest unit normally used for that currency. */
export function normalizeAmount(amount, currency) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return 0;
  return currency === 'KHR' ? Math.round(value) : Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Convert an amount from `currency` into the wedding's base currency. */
export function toBaseAmount(amount, currency, baseCurrency, exchangeRate) {
  if (currency === baseCurrency) return normalizeAmount(amount, currency);
  const converted = baseCurrency === 'KHR' ? amount * exchangeRate : amount / exchangeRate;
  return normalizeAmount(converted, baseCurrency);
}

/** MongoDB aggregation expression that normalises `$amount` into the base currency. */
export function baseAmountExpression(baseCurrency, exchangeRate) {
  const factor = baseCurrency === 'KHR' ? exchangeRate : 1 / exchangeRate;
  return {
    $cond: [
      { $eq: ['$currency', baseCurrency] },
      '$amount',
      { $multiply: ['$amount', factor] },
    ],
  };
}
