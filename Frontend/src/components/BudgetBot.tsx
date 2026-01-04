import React, { useEffect, useState } from 'react';
import { getBudgetSuggestions } from '../api';

export default function BudgetBot() {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    const res: any = await getBudgetSuggestions();
    if (res && res.error) { setError(res.error); setSuggestions([]); } else { setSuggestions(res); }
  }

  useEffect(() => { load(); }, []);

  return (
    <div style={{ marginTop: 18 }}>
      <h2>Budget Bot (stub)</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <button onClick={load} style={{ marginBottom: 8 }}>Refresh</button>
      <ul>
        {suggestions.map((s, i) => (<li key={i}>{s.message || JSON.stringify(s)}</li>))}
      </ul>
    </div>
  );
}
