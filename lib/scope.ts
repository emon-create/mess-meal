import { getAvailableMonths } from './queries';
import { currentMonth, isValidMonth } from './month';

export async function resolveMonth(requested?: string): Promise<string> {
  if (isValidMonth(requested)) return requested;

  const now = currentMonth();
  let months: string[] = [];
  try {
    months = await getAvailableMonths();
  } catch {
    months = [];
  }

  if (months.includes(now)) return now;
  const past = months.filter((m) => m <= now);
  return past[0] || months[0] || now;
}
