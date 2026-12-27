import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './db.js';
import { createApp } from './app.js';

const port = Number(process.env.PORT) || 5000;
const host = process.env.HOST || '0.0.0.0';

try {
  const connection = await connectDB();
  const app = createApp();

  const server = app.listen(port, host, () => {
    console.log('');
    console.log('  ❖ ចំណងដៃ — Wedding Gift Ledger');
    console.log(`  ➜ App:      http://localhost:${port}`);
    console.log(`  ➜ API:      http://localhost:${port}/api/health`);
    console.log(`  ➜ MongoDB:  ${connection.host}:${connection.port}/${connection.name}`);
    console.log('');
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Set PORT in .env to a free port.`);
    } else {
      console.error('Server error:', error);
    }
    process.exit(1);
  });

  let closing = false;
  const shutdown = async (signal) => {
    if (closing) return;
    closing = true;
    console.log(`\n${signal} received, shutting down...`);
    const forceExit = setTimeout(() => process.exit(1), 5000);
    forceExit.unref();
    server.close(async () => {
      await disconnectDB();
      if (mongoose.connection.readyState !== 0) await mongoose.disconnect().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
} catch (error) {
  console.error('Failed to start server:', error.message);
  process.exit(1);
}
