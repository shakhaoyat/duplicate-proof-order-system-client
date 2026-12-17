/**
 * Formats integer/decimal amounts in Bangladeshi Taka (৳) with clean grouping.
 */
export function formatTaka(amount) {
  const numeric = Number(amount) || 0;
  return `৳${numeric.toLocaleString('en-US')}`;
}
