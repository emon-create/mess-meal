import { Pool } from 'pg';
import seed from './seed.json';

const SCHEMA_SQL = `
create table if not exists members (
  id serial primary key,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists meals (
  id serial primary key,
  date date not null,
  member_id integer not null references members(id) on delete cascade,
  lunch numeric(6,2) not null default 0,
  dinner numeric(6,2) not null default 0,
  unique (date, member_id)
);

create table if not exists expenses (
  id serial primary key,
  date date not null,
  description text not null default '',
  paid_by integer references members(id) on delete set null,
  amount numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists deposits (
  id serial primary key,
  date date not null,
  member_id integer not null references members(id) on delete cascade,
  amount numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists meals_date_idx on meals (date);
create index if not exists expenses_date_idx on expenses (date);
create index if not exists deposits_date_idx on deposits (date);
`;

let pool: Pool | undefined;
let initPromise: Promise<void> | undefined;

export function getDbUrl(): string {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.PG_URL ||
    ''
  );
}

export function getPool(): Pool {
  if (!pool) {
    const connectionString = getDbUrl();
    if (!connectionString) {
      throw new Error(
        'ডাটাবেস কানেক্ট করা নেই (DATABASE_URL missing)। README-র ৩ নম্বর ধাপ দেখুন।'
      );
    }
    const local = /localhost|127\.0\.0\.1/.test(connectionString);
    pool = new Pool({
      connectionString,
      max: 3,
      idleTimeoutMillis: 10_000,
      ssl: local ? undefined : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function seedIfEmpty(client: Pool | import('pg').PoolClient) {
  const { rows } = await client.query<{ c: number }>(
    'select count(*)::int as c from members'
  );
  if ((rows[0]?.c ?? 0) > 0) return;
  if (!seed || !Array.isArray(seed.members) || seed.members.length === 0) return;

  const idByName = new Map<string, number>();
  let order = 0;
  for (const name of seed.members) {
    const res = await client.query<{ id: number }>(
      'insert into members (name, sort_order) values ($1, $2) returning id',
      [name, order++]
    );
    idByName.set(name, res.rows[0].id);
  }

  for (const m of seed.meals as any[]) {
    const memberId = idByName.get(m.member);
    if (!memberId) continue;
    if (!m.lunch && !m.dinner) continue;
    await client.query(
      'insert into meals (date, member_id, lunch, dinner) values ($1,$2,$3,$4) on conflict (date, member_id) do update set lunch = excluded.lunch, dinner = excluded.dinner',
      [m.date, memberId, m.lunch || 0, m.dinner || 0]
    );
  }

  for (const e of seed.expenses as any[]) {
    await client.query(
      'insert into expenses (date, description, paid_by, amount) values ($1,$2,$3,$4)',
      [e.date, e.description || '', e.paidBy ? idByName.get(e.paidBy) ?? null : null, e.amount || 0]
    );
  }

  for (const d of seed.deposits as any[]) {
    const memberId = idByName.get(d.member);
    if (!memberId) continue;
    await client.query(
      'insert into deposits (date, member_id, amount) values ($1,$2,$3)',
      [d.date, memberId, d.amount || 0]
    );
  }
}

const INIT_LOCK_KEY = 918273645;

async function init() {
  const pool = getPool();
  const client = await pool.connect();
  let locked = false;
  try {
    // একসাথে দুটো রিকোয়েস্ট এলে ডাবল সিডিং যেন না হয়
    try {
      await client.query('select pg_advisory_lock($1)', [INIT_LOCK_KEY]);
      locked = true;
    } catch {
      locked = false;
    }
    await client.query(SCHEMA_SQL);
    await seedIfEmpty(client);
  } finally {
    if (locked) {
      try {
        await client.query('select pg_advisory_unlock($1)', [INIT_LOCK_KEY]);
      } catch {
        /* ignore */
      }
    }
    client.release();
  }
}

export async function ensureSchema(): Promise<void> {
  if (!initPromise) {
    initPromise = init().catch((err) => {
      initPromise = undefined;
      throw err;
    });
  }
  return initPromise;
}

export async function withDb<T>(fn: (client: Pool) => Promise<T>): Promise<T> {
  await ensureSchema();
  return fn(getPool());
}

export async function withTx<T>(
  fn: (client: import('pg').PoolClient) => Promise<T>
): Promise<T> {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query('begin');
    const result = await fn(client);
    await client.query('commit');
    return result;
  } catch (err) {
    try {
      await client.query('rollback');
    } catch {
      /* ignore */
    }
    throw err;
  } finally {
    client.release();
  }
}
