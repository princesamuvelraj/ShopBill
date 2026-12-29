import { useState } from 'react';
import { THEMES, applyTheme, currentTheme, customColours } from '../themes.js';

export default function ThemePicker() {
  const [theme, setTheme] = useState(currentTheme());
  const [own, setOwn] = useState(customColours());
  const pick = (id) => { setTheme(id); applyTheme(id); };
  const change = (i, colour) => {
    const next = own.map((c, n) => (n === i ? colour : c));
    setOwn(next);
    applyTheme('custom', next);
  };
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="field">
        <label>Colour theme</label>
        <select className="select" value={theme} onChange={(e) => pick(e.target.value)}>
          {Object.entries(THEMES).map(([id, [name]]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
      {theme === 'custom' && ['Background', 'Button colour'].map((label, i) => (
        <div className="field" key={label}>
          <label>{label}</label>
          <input type="color" value={own[i]} onChange={(e) => change(i, e.target.value)} />
        </div>
      ))}
    </div>
  );
}
