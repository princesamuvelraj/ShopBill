import { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useStore } from '../../store.js';
import { money, rangeText } from '../../utils.js';
import { billsIn, expensesIn, sum, paymentBreakdown, productStats, salesSeries, dayWise } from '../../analytics.js';
import RangePicker, { initialRange, useRange } from '../../components/RangePicker.jsx';

export default function Dashboard() {
  const { bills, expenses, products, settings } = useStore();
  const cur = settings.currency || '₹';
  const [r, setR] = useState(initialRange('today'));
  const [mode, setMode] = useState('daily');
  const range = useRange(r);
  const list = billsIn(bills, range);
  const sales = sum(list, (b) => b.total);
  const spent = sum(expensesIn(expenses, range), (e) => Number(e.amount));
  const stats = productStats(list);
  const sold = new Map(stats.map((s) => [s.name, s.qty]));
  const least = products.filter((p) => p.enabled).map((p) => ({ name: p.name, qty: sold.get(p.name) || 0 }))
    .sort((a, b) => a.qty - b.qty).slice(0, 5);

  const cards = [
    ['Sales', money(sales, cur)], ['Bills', list.length], ['Average bill', money(list.length ? sales / list.length : 0, cur)],
    ['Expenses', money(spent, cur)], ['Estimated profit', money(sales - spent, cur)],
    ...(settings.taxEnabled ? [['Tax collected', money(sum(list, (b) => b.taxAmount || 0), cur)]] : []),
    ...paymentBreakdown(list).map((p) => [p.name, money(p.value, cur)]),
  ];

  const table = (title, head, rows) => (
    <div className="card table-wrap">
      <h3>{title}</h3>
      <table className="tbl">
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={head.length} className="muted">No data</td></tr>}
          {rows.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i}>{c}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      <div className="page-title">Dashboard</div>
      <RangePicker value={r} onChange={setR} />
      <div className="muted small" style={{ marginBottom: 10 }}>{rangeText(range)}</div>
      <div className="grid stats">
        {cards.map(([label, value]) => (
          <div className="card stat" key={label}><div className="lbl">{label}</div><div className="val">{value}</div></div>
        ))}
      </div>
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="row between wrap">
          <h3>Sales graph</h3>
          <div className="tabs" style={{ marginBottom: 0 }}>
            {['daily', 'weekly', 'monthly'].map((m) => (
              <button key={m} className={`tab ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)}>{m}</button>
            ))}
          </div>
        </div>
        <div className="chart-box">
          <ResponsiveContainer>
            <BarChart data={salesSeries(bills, mode)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => money(v, cur)} contentStyle={{ color: '#111' }} />
              <Bar dataKey="sales" name="Sales" fill="var(--brown)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid two" style={{ marginBottom: 14 }}>
        {table('Best-selling', ['Product', 'Qty', 'Revenue'], stats.slice(0, 5).map((s) => [s.name, s.qty, money(s.revenue, cur)]))}
        {table('Least-selling', ['Product', 'Qty'], least.map((s) => [s.name, s.qty]))}
      </div>
      {table('Day-wise sales', ['Date', 'Bills', 'Sales'], dayWise(list).map((d) => [d.day, d.bills, money(d.total, cur)]))}
    </>
  );
}
