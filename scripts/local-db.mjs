/**
 * লোকাল ডেভেলপমেন্টের জন্য ছোট Postgres সার্ভার (PGlite)।
 * Neon/Vercel-এ ডিপ্লয় করার সময় এটার দরকার নেই — শুধু নিজের পিসিতে
 * ডাটাবেস ছাড়া টেস্ট করতে কাজে লাগে।
 *
 * চালানো:  npm run db
 * ডাটা থাকে: ./.pgdata ফোল্ডারে (git-এ যাবে না)
 */
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { mkdirSync } from 'node:fs';

const DATA_DIR = './.pgdata';
const PORT = Number(process.env.LOCAL_DB_PORT || 5432);

mkdirSync(DATA_DIR, { recursive: true });

const db = await PGlite.create(DATA_DIR);
const server = new PGLiteSocketServer({ db, port: PORT, host: '127.0.0.1', maxConnections: 10 });
await server.start();

console.log(`লোকাল ডাটাবেস চালু: postgres://postgres:postgres@127.0.0.1:${PORT}/postgres`);
console.log('এই টার্মিনাল খোলা রাখো, অন্য টার্মিনালে `npm run dev` চালাও।');

const stop = async () => {
  try {
    await server.stop();
    await db.close();
  } catch {
    /* ignore */
  }
  process.exit(0);
};

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
