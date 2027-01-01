import { useMoneyStore } from './moneyStore';

/** Wraps a value for CSV: quotes it when it holds a comma, quote or line break. */
const cell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};

/** Every transaction as CSV text, newest first, ready for Excel or Google Sheets. */
export function transactionsCsv() {
  const { transactions, categories } = useMoneyStore.getState();
  const name = (id: string) => categories.find((c) => c.id === id)?.name ?? id;
  const rows = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) => [
      t.date,
      t.type === 'exp' ? 'Expense' : 'Income',
      t.amount,
      name(t.category),
      t.pay ?? '',
      t.note,
    ]);
  return [['Date', 'Type', 'Amount (INR)', 'Category', 'Paid with', 'Note'], ...rows]
    .map((r) => r.map(cell).join(','))
    .join('\n');
}

export function downloadCsv() {
  // The BOM makes Excel read the ₹ sign and Hindi text correctly
  const blob = new Blob(['\ufeff' + transactionsCsv()], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daycraft-money-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
