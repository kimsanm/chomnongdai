import { Settings, SETTINGS_KEY } from '../models/Settings.js';

/**
 * Returns the single wedding settings document, creating it with defaults on first use.
 * Handles the rare race between two concurrent first requests.
 */
export async function getOrCreateSettings() {
  let doc = await Settings.findOne({ key: SETTINGS_KEY });
  if (doc) return doc;

  try {
    doc = await Settings.create({ key: SETTINGS_KEY });
    return doc;
  } catch (error) {
    if (error?.code === 11000) {
      doc = await Settings.findOne({ key: SETTINGS_KEY });
      if (doc) return doc;
    }
    throw error;
  }
}
