import 'dotenv/config';
import { connectDB, disconnectDB } from './db.js';
import { seedDemoData } from './services/demoService.js';

async function main() {
  try {
    const connection = await connectDB();
    console.log(`Connected to MongoDB at ${connection.host}:${connection.port}/${connection.name}`);

    const { insertedCount, settings } = await seedDemoData();
    console.log(`Seeded ${insertedCount} demo gifts for ${settings.coupleName1} & ${settings.coupleName2} (${settings.weddingDate}).`);
    console.log('Demo data replaces existing gifts and wedding settings.');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB().catch(() => {});
  }
}

main();
