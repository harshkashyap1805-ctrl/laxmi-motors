import { connectDB } from '../config/db.js';
import { initializeData } from '../services/store.js';

async function run() {
  const mode = await connectDB();
  await initializeData();
  console.log(`[Seed] Completed successfully (mode: ${mode}).`);
  process.exit(0);
}

run().catch((err) => {
  console.error('[Seed Failed]', err);
  process.exit(1);
});
