import { useState } from 'react';
import { actions, getState } from '../store.js';

// category: [icon, name, [product, price], ...]
const PRESETS = {
  'Coffee Shop': [['☕', 'Coffee', ['Filter Coffee', 30], ['Cappuccino', 120]], ['🍵', 'Tea', ['Masala Tea', 25]]],
  'Restaurant / Hotel': [['🍛', 'Meals', ['Veg Meals', 100], ['Chicken Biryani', 180]], ['🥞', 'Tiffin', ['Masala Dosa', 70], ['Idli (2)', 30]]],
  Bakery: [['🍞', 'Bread', ['Milk Bread', 45]], ['🍰', 'Cakes', ['Black Forest (500g)', 350], ['Veg Puff', 25]]],
  Supermarket: [['🌾', 'Grocery', ['Rice 1kg', 70], ['Sugar 1kg', 48]], ['🧼', 'Household', ['Soap', 40]]],
  'Retail Shop': [['🛍️', 'General', ['Item 1', 100]]],
};

export default function ShopType() {
  const [type, setType] = useState(getState().shopType || 'Coffee Shop');
  const [msg, setMsg] = useState('');
  const apply = () => {
    if (!window.confirm('This will replace all products, categories and held bills. Continue?')) return;
    const categories = [];
    const products = [];
    PRESETS[type].forEach(([icon, name, ...items], c) => {
      categories.push({ id: `cat-${c}-${Date.now()}`, name, icon });
      items.forEach(([n, price], i) =>
        products.push({ id: `p-${c}-${i}-${Date.now()}`, name: n, price, categoryId: categories[c].id, image: '', enabled: true }));
    });
    actions.loadPreset(type, categories, products);
    setMsg(`${type} sample items loaded`);
  };
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="field">
        <label>Shop type</label>
        <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
          {Object.keys(PRESETS).map((k) => <option key={k}>{k}</option>)}
        </select>
      </div>
      <button className="btn primary" onClick={apply}>Load this shop type</button>
      {msg && <div className="badge green">{msg}</div>}
    </div>
  );
}
