import { withDb, withTx } from './db';
import { monthStart, nextMonthStart, round2Safe } from './shared';

export type Member = { id: number; name: string; sortOrder: number };

export type MealCell = {
  date: string;
  memberId: number;
  lunch: number;
  dinner: number;
};

export type Expense = {
  id: number;
  date: string;
  description: string;
  paidBy: number | null;
  payerName: string | null;
  amount: number;
};

export type Deposit = {
  id: number;
  date: string;
  memberId: number;
  memberName: string;
  amount: number;
};

export type MemberStat = {
  id: number;
  name: string;
  meals: number;
  mealCost: number;
  deposit: number;
  bazarPaid: number;
  balance: number;
};

export type Stats = {
  month: string;
  totalMeals: number;
  totalBazar: number;
  mealRate: number;
  totalDeposit: number;
  memberCount: number;
  perMember: MemberStat[];
};

export async function getMembers(): Promise<Member[]> {
  return withDb(async (db) => {
    const { rows } = await db.query(
      'select id, name, sort_order::int as "sortOrder" from members order by sort_order, id'
    );
    return rows as Member[];
  });
}

export async function getMeals(month: string): Promise<MealCell[]> {
  return withDb(async (db) => {
    const { rows } = await db.query(
      `select date::text as date,
              member_id::int as "memberId",
              lunch::float8 as lunch,
              dinner::float8 as dinner
         from meals
        where date >= $1 and date < $2
        order by date`,
      [monthStart(month), nextMonthStart(month)]
    );
    return rows as MealCell[];
  });
}

export async function getExpenses(month: string): Promise<Expense[]> {
  return withDb(async (db) => {
    const { rows } = await db.query(
      `select e.id::int as id,
              e.date::text as date,
              e.description,
              e.paid_by::int as "paidBy",
              m.name as "payerName",
              e.amount::float8 as amount
         from expenses e
         left join members m on m.id = e.paid_by
        where e.date >= $1 and e.date < $2
        order by e.date desc, e.id desc`,
      [monthStart(month), nextMonthStart(month)]
    );
    return rows as Expense[];
  });
}

export async function getDeposits(month: string): Promise<Deposit[]> {
  return withDb(async (db) => {
    const { rows } = await db.query(
      `select d.id::int as id,
              d.date::text as date,
              d.member_id::int as "memberId",
              m.name as "memberName",
              d.amount::float8 as amount
         from deposits d
         join members m on m.id = d.member_id
        where d.date >= $1 and d.date < $2
        order by d.date desc, d.id desc`,
      [monthStart(month), nextMonthStart(month)]
    );
    return rows as Deposit[];
  });
}

export function buildStats(
  month: string,
  members: Member[],
  meals: MealCell[],
  expenses: Expense[],
  deposits: Deposit[]
): Stats {
  const mealsByMember = new Map<number, number>();
  let totalMeals = 0;
  for (const m of meals) {
    const count = (Number(m.lunch) || 0) + (Number(m.dinner) || 0);
    if (count === 0) continue;
    totalMeals += count;
    mealsByMember.set(m.memberId, (mealsByMember.get(m.memberId) || 0) + count);
  }

  const totalBazar = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const totalDeposit = deposits.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const mealRate = totalMeals > 0 ? totalBazar / totalMeals : 0;

  const depositByMember = new Map<number, number>();
  for (const d of deposits) {
    depositByMember.set(d.memberId, (depositByMember.get(d.memberId) || 0) + (Number(d.amount) || 0));
  }

  const bazarByMember = new Map<number, number>();
  for (const e of expenses) {
    if (!e.paidBy) continue;
    bazarByMember.set(e.paidBy, (bazarByMember.get(e.paidBy) || 0) + (Number(e.amount) || 0));
  }

  const perMember: MemberStat[] = members.map((m) => {
    const memberMeals = mealsByMember.get(m.id) || 0;
    const mealCost = memberMeals * mealRate;
    const deposit = depositByMember.get(m.id) || 0;
    return {
      id: m.id,
      name: m.name,
      meals: round2Safe(memberMeals),
      mealCost: round2Safe(mealCost),
      deposit: round2Safe(deposit),
      bazarPaid: round2Safe(bazarByMember.get(m.id) || 0),
      balance: round2Safe(deposit - mealCost),
    };
  });

  return {
    month,
    totalMeals: round2Safe(totalMeals),
    totalBazar: round2Safe(totalBazar),
    mealRate: round2Safe(mealRate),
    totalDeposit: round2Safe(totalDeposit),
    memberCount: members.length,
    perMember,
  };
}

export async function getStats(month: string): Promise<Stats> {
  const [members, meals, expenses, deposits] = await Promise.all([
    getMembers(),
    getMeals(month),
    getExpenses(month),
    getDeposits(month),
  ]);
  return buildStats(month, members, meals, expenses, deposits);
}

export async function setMeal(
  date: string,
  memberId: number,
  lunch: number,
  dinner: number
): Promise<void> {
  await withDb(async (db) => {
    await db.query(
      `insert into meals (date, member_id, lunch, dinner)
       values ($1, $2, $3, $4)
       on conflict (date, member_id)
       do update set lunch = excluded.lunch, dinner = excluded.dinner`,
      [date, memberId, lunch, dinner]
    );
  });
}

export async function addExpense(input: {
  date: string;
  description: string;
  paidBy: number | null;
  amount: number;
}): Promise<void> {
  await withDb(async (db) => {
    await db.query(
      'insert into expenses (date, description, paid_by, amount) values ($1, $2, $3, $4)',
      [input.date, input.description, input.paidBy, input.amount]
    );
  });
}

export async function deleteExpense(id: number): Promise<void> {
  await withDb(async (db) => {
    await db.query('delete from expenses where id = $1', [id]);
  });
}

export async function addDeposit(input: {
  date: string;
  memberId: number;
  amount: number;
}): Promise<void> {
  await withDb(async (db) => {
    await db.query('insert into deposits (date, member_id, amount) values ($1, $2, $3)', [
      input.date,
      input.memberId,
      input.amount,
    ]);
  });
}

export async function deleteDeposit(id: number): Promise<void> {
  await withDb(async (db) => {
    await db.query('delete from deposits where id = $1', [id]);
  });
}

export async function addMember(name: string): Promise<Member> {
  return withDb(async (db) => {
    const { rows } = await db.query(
      `insert into members (name, sort_order)
       values ($1, coalesce((select max(sort_order) + 1 from members), 0))
       returning id, name, sort_order::int as "sortOrder"`,
      [name.trim()]
    );
    return rows[0] as Member;
  });
}

export async function renameMember(id: number, name: string): Promise<void> {
  await withDb(async (db) => {
    await db.query('update members set name = $1 where id = $2', [name.trim(), id]);
  });
}

export async function deleteMember(id: number): Promise<void> {
  await withDb(async (db) => {
    await db.query('delete from members where id = $1', [id]);
  });
}

export async function getAvailableMonths(): Promise<string[]> {
  return withDb(async (db) => {
    const { rows } = await db.query(
      `select distinct to_char(d, 'YYYY-MM') as month from (
         select date as d from meals
         union all select date as d from expenses
         union all select date as d from deposits
       ) t
       order by month desc`
    );
    return (rows as { month: string }[]).map((r) => r.month);
  });
}

export async function exportAll() {
  return withDb(async (db) => {
    const members = (await db.query('select id, name, sort_order::int as "sortOrder" from members order by sort_order, id')).rows;
    const meals = (await db.query('select date::text as date, member_id::int as "memberId", lunch::float8 as lunch, dinner::float8 as dinner from meals order by date')).rows;
    const expenses = (await db.query('select id::int as id, date::text as date, description, paid_by::int as "paidBy", amount::float8 as amount from expenses order by date')).rows;
    const deposits = (await db.query('select id::int as id, date::text as date, member_id::int as "memberId", amount::float8 as amount from deposits order by date')).rows;
    return {
      exportedAt: new Date().toISOString(),
      app: 'mess-meal',
      version: 1,
      members,
      meals,
      expenses,
      deposits,
    };
  });
}

export async function importAll(payload: any): Promise<void> {
  await withTx(async (db) => {
      await db.query('delete from meals');
      await db.query('delete from deposits');
      await db.query('delete from expenses');
      await db.query('delete from members');

      const idMap = new Map<number, number>();
      let order = 0;
      for (const m of payload.members || []) {
        const res = await db.query(
          'insert into members (name, sort_order) values ($1, $2) returning id',
          [m.name, typeof m.sortOrder === 'number' ? m.sortOrder : order++]
        );
        idMap.set(Number(m.id), res.rows[0].id);
      }
      for (const m of payload.meals || []) {
        const memberId = idMap.get(Number(m.memberId));
        if (!memberId) continue;
        await db.query(
          'insert into meals (date, member_id, lunch, dinner) values ($1,$2,$3,$4)',
          [m.date, memberId, m.lunch || 0, m.dinner || 0]
        );
      }
      for (const e of payload.expenses || []) {
        await db.query('insert into expenses (date, description, paid_by, amount) values ($1,$2,$3,$4)', [
          e.date,
          e.description || '',
          e.paidBy ? idMap.get(Number(e.paidBy)) ?? null : null,
          e.amount || 0,
        ]);
      }
      for (const d of payload.deposits || []) {
        const memberId = idMap.get(Number(d.memberId));
        if (!memberId) continue;
        await db.query('insert into deposits (date, member_id, amount) values ($1,$2,$3)', [
          d.date,
          memberId,
          d.amount || 0,
        ]);
      }
  });
}

export async function resetMonth(month: string): Promise<void> {
  await withDb(async (db) => {
    await db.query('delete from meals where date >= $1 and date < $2', [monthStart(month), nextMonthStart(month)]);
    await db.query('delete from expenses where date >= $1 and date < $2', [monthStart(month), nextMonthStart(month)]);
    await db.query('delete from deposits where date >= $1 and date < $2', [monthStart(month), nextMonthStart(month)]);
  });
}

export async function resetAll(): Promise<void> {
  await withDb(async (db) => {
    await db.query('delete from meals');
    await db.query('delete from deposits');
    await db.query('delete from expenses');
  });
}
