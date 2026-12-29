import { useState } from 'react';
import { useStore } from '../../store.js';
import { num, dayKey, fmtDateTime, rangeText, exportCSV, exportPDF, stamp } from '../../utils.js';
import { billsIn, expensesIn, sum, paymentBreakdown, productStats, dayWise } from '../../analytics.js';
import RangePicker, { initialRange, useRange } from '../../components/RangePicker.jsx';
import ExportButtons from '../../components/ExportButtons.jsx';

export default function Downloads() {
  const { bills, expenses, products, categories, settings } = useStore();
  const [r, setR] = useState(initialRange('today'));
  const range = useRange(r);
  const list = billsIn(bills, range);
  const exps = expensesIn(expenses, range);
  const cat = new Map(categories.map((c) => [c.id, c.name]));
  const catOf = new Map(products.map((p) => [p.name, cat.get(p.categoryId) || 'Other']));
  const stats = productStats(list);
  const sales = sum(list, (b) => b.total);
  const spent = sum(exps, (e) => Number(e.amount));
  const byCategory = {};
  stats.forEach((s) => {
    const k = catOf.get(s.name) || 'Removed product';
    byCategory[k] = byCategory[k] || [k, 0, 0];
    byCategory[k][1] += s.qty;
    byCategory[k][2] += s.revenue;
  });

  // key: [title, head, rows, uses the date range]
  const reports = {
    profit: ['Profit summary', ['Item', 'Value'], [['Sales', num(sales)], ['Expenses', num(spent)], ['Estimated profit', num(sales - spent)]], true],
    sales: ['Day-wise sales', ['Date', 'Bills', 'Sales'], dayWise(list).map((d) => [d.day, d.bills, num(d.total)]), true],
    bills: ['Bills', ['Bill no', 'Date', 'Payment', 'Tax', 'Total'], list.map((b) => [b.number, fmtDateTime(b.createdAt), b.paymentLabel, num(b.taxAmount || 0), num(b.total)]), true],
    items: ['Bill items', ['Bill no', 'Date', 'Product', 'Qty', 'Price'], list.flatMap((b) => b.items.map((i) => [b.number, dayKey(b.createdAt), i.name, i.qty, num(i.price)])), true],
    productSales: ['Product sales', ['Product', 'Qty', 'Revenue'], stats.map((s) => [s.name, s.qty, num(s.revenue)]), true],
    categorySales: ['Category sales', ['Category', 'Qty', 'Revenue'], Object.values(byCategory).map(([k, q, v]) => [k, q, num(v)]), true],
    payments: ['Payment methods', ['Method', 'Amount'], paymentBreakdown(list).map((p) => [p.name, num(p.value)]), true],
    expenses: ['Expenses', ['Date', 'Type', 'Note', 'Amount'], exps.map((e) => [e.date, e.type, e.note || '', num(e.amount)]), true],
    products: ['Product list', ['Product', 'Category', 'Price', 'Status'], products.map((p) => [p.name, cat.get(p.categoryId) || '', num(p.price), p.enabled ? 'Enabled' : 'Disabled']), false],
    categories: ['Category list', ['Category', 'Products'], categories.map((c) => [c.name, products.filter((p) => p.categoryId === c.id).length]), false],
  };

  const pdf = (key) => {
    const [title, head, rows, dated] = reports[key];
    exportPDF({ filename: `${key}-${stamp()}.pdf`, title: `${settings.shopName} - ${title}`, subtitle: dated ? rangeText(range) : '', head, rows });
  };
  const csv = (key) => exportCSV(`${key}-${stamp()}.csv`, reports[key][1], reports[key][2]);
  const allCsv = () => exportCSV(`all-reports-${stamp()}.csv`, [settings.shopName, rangeText(range)],
    Object.values(reports).flatMap(([title, head, rows]) => [[], [title], head, ...rows]));

  return (
    <>
      <div className="page-title">
        Reports
        <button className="btn sm primary" onClick={allCsv}>All reports (CSV)</button>
      </div>
      <RangePicker value={r} onChange={setR} />
      <div className="muted small" style={{ marginBottom: 10 }}>{rangeText(range)}</div>
      {Object.entries(reports).map(([key, [title, , rows, dated]]) => (
        <div className="card row between wrap" key={key} style={{ marginBottom: 8 }}>
          <div><b>{title}</b><div className="muted small">{rows.length} rows{dated ? '' : ' · all dates'}</div></div>
          <ExportButtons disabled={!rows.length} onCsv={() => csv(key)} onPdf={() => pdf(key)} />
        </div>
      ))}
    </>
  );
}
