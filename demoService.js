import { Gift } from '../models/Gift.js';
import { Settings, SETTINGS_KEY } from '../models/Settings.js';
import { buildDemoData } from '../data/demoData.js';
import { parseDateOnly, todayDateOnly } from '../utils/date.js';
import { serializeSettings } from '../utils/serializers.js';

/**
 * Replace every gift and the wedding settings with the curated demo wedding.
 * Used by `npm run seed` and the Settings page demo tools.
 */
export async function seedDemoData() {
  const baseDate = todayDateOnly();
  const { settings, gifts } = buildDemoData(baseDate);

  await Promise.all([Gift.deleteMany({}), Settings.deleteMany({})]);

  const settingsDoc = await Settings.create({
    key: SETTINGS_KEY,
    ...settings,
    weddingDate: parseDateOnly(settings.weddingDate),
    isDemo: true,
  });

  const inserted = await Gift.insertMany(gifts);

  return {
    settings: serializeSettings(settingsDoc),
    insertedCount: inserted.length,
  };
}
