import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import settingsRoutes from './routes/settings.js';
import statsRoutes from './routes/stats.js';
import giftsRoutes from './routes/gifts.js';
import demoRoutes from './routes/demo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.disable('x-powered-by');

  const allowedOrigins = process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
    : true;
  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json({ limit: '100kb' }));

  // Lightweight security headers (kept dependency-free for this local-first app)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'chomlong-dai-api',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      databaseName: mongoose.connection.name || null,
      time: new Date().toISOString(),
    });
  });

  app.use('/api/settings', settingsRoutes);
  app.use('/api/stats', statsRoutes);
  app.use('/api/gifts', giftsRoutes);
  app.use('/api/demo', demoRoutes);

  app.use('/api', (req, res) => {
    res.status(404).json({ message: 'រកមិនឃើញផ្លូវ API នេះទេ' });
  });

  // Serve the production React build when it exists (npm run build).
  const clientDist = path.resolve(__dirname, '../client/dist');
  const indexHtml = path.join(clientDist, 'index.html');

  if (fs.existsSync(indexHtml)) {
    app.use(
      express.static(clientDist, {
        index: false,
        maxAge: '1h',
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.includes(`${path.sep}fonts${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          }
        },
      }),
    );

    app.use((req, res, next) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith('/api') &&
        req.accepts('html') &&
        !path.extname(req.path)
      ) {
        res.setHeader('Cache-Control', 'no-cache');
        return res.sendFile(indexHtml);
      }
      return next();
    });
  } else {
    app.get('/', (req, res) => {
      res.json({
        name: 'ចំណងដៃ API',
        message: 'API កំពុងដំណើរការ។ សូមបង្កើត React app ដោយប្រើ `npm run build` ឬដំណើរការ dev server ដោយ `npm run client`។',
        health: '/api/health',
      });
    });
  }

  app.use((req, res) => {
    res.status(404).json({ message: 'រកមិនឃើញអ្វីដែលអ្នកកំពុងស្វែងរកទេ' });
  });

  // Central error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'ទម្រង់ទិន្នន័យ JSON មិនត្រឹមត្រូវ' });
    }
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ message: 'ទិន្នន័យធំលើសកំណត់' });
    }
    if (err?.name === 'ValidationError') {
      const errors = {};
      for (const [field, detail] of Object.entries(err.errors || {})) {
        errors[field] = detail.message;
      }
      return res.status(400).json({ message: 'ទិន្នន័យមិនត្រឹមត្រូវ', errors });
    }
    if (err?.name === 'CastError') {
      return res.status(400).json({ message: 'លេខសម្គាល់ទិន្នន័យមិនត្រឹមត្រូវ' });
    }
    if (err?.code === 11000) {
      return res.status(409).json({ message: 'ទិន្នន័យស្ទួនមិនត្រូវបានអនុញ្ញាតទេ' });
    }

    console.error('[server error]', err);
    return res.status(500).json({ message: 'មានបញ្ហានៅម៉ាស៊ីនមេ សូមព្យាយាមម្ដងទៀត' });
  });

  return app;
}
