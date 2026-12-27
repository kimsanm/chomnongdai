import { Router } from 'express';
import { getOrCreateSettings } from '../services/settingsService.js';
import { buildStats } from '../services/statsService.js';

const router = Router();

router.get('/', async (req, res) => {
  const settings = await getOrCreateSettings();
  const stats = await buildStats(settings);
  return res.json({ stats });
});

export default router;
