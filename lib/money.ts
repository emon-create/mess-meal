export function round2(n: number): number {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function money(n: number): string {
  const v = round2(n);
  const sign = v < 0 ? '-' : '';
  const abs = Math.abs(v);
  const [intPart, decPart] = abs.toFixed(2).split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}৳${grouped}${decPart === '00' ? '' : '.' + decPart}`;
}

export function num(n: number): string {
  const v = round2(n);
  return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, '');
}
