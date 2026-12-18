import { env } from './config/env.js';
import app from './app.js';
import { connectDB } from './config/db.js';

async function start() {
  try {
    await connectDB();
    const server = app.listen(env.port, () => console.log(`API running on http://localhost:${env.port} (${env.nodeEnv})`));
    const shutdown = () => server.close(() => process.exit(0));
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
