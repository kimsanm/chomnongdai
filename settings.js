import { Router } from 'express';
import { getOrCreateSettings } from '../services/settingsService.js';
import { serializeSettings } from '../utils/serializers.js';
import { validateSettingsPayload } from '../utils/validation.js';

const router = Router();

router.get('/', async (req, res) => {
  const doc = await getOrCreateSettings();
  return res.json({ settings: serializeSettings(doc) });
});

router.put('/', async (req, res) => {
  const { data, errors } = validateSettingsPayload(req.body);
  if (errors) {
    return res.status(400).json({
      message: 'សូមពិនិត្យព័ត៌មានមង្គលការឡើងវិញ',
      errors,
    });
  }

  const doc = await getOrCreateSettings();
  Object.assign(doc, data);
  await doc.save();

  return res.json({
    message: 'បានរក្សាទុកការកំណត់ដោយជោគជ័យ',
    settings: serializeSettings(doc),
  });
});

export default router;
