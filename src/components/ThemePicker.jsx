import { useState } from 'react';
import { THEMES, applyTheme, currentTheme, customColours } from '../themes.js';

export default function ThemePicker() {
  const [theme, setTheme] = useState(currentTheme());
  const [own, setOwn] = useState(customColours());
  const change = (i, colour) => setOwn(own.map((c, n) => (n === i ? colour : c)));
  const load = () => applyTheme(theme, theme === 'custom' ? own : undefined);
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="field">
        <label>Colour theme</label>
        <select className="select" value={theme} onChange={(e) => setTheme(e.target.value)}>
          {Object.entries(THEMES).map(([id, [name]]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
      {theme === 'custom' && ['Background', 'Button colour'].map((label, i) => (
        <div className="field" key={label}>
          <label>{label}</label>
          <input type="color" value={own[i]} onChange={(e) => change(i, e.target.value)} />
        </div>
      ))}
      <button type="button" className="btn primary" onClick={load}>Load this colour theme</button>
    </div>
  );
}
