import { Router } from 'express';
import { seedDemoData } from '../services/demoService.js';

const router = Router();

router.post('/seed', async (req, res) => {
  if (process.env.ENABLE_DEMO_TOOLS === 'false') {
    return res.status(403).json({ message: 'មុខងារទិន្នន័យគំរូត្រូវបានបិទ។' });
  }

  const result = await seedDemoData();
  return res.json({
    message: 'បានបញ្ចូលទិន្នន័យគំរូដោយជោគជ័យ',
    ...result,
  });
});

export default router;
