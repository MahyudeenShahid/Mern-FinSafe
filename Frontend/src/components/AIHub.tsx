import React, { useState } from 'react';
import { advisorQuery, getBudgetSuggestions } from '../api';

export default function AIHub() {
  const [weekly, setWeekly] = useState<string | null>(null);
  const [daily, setDaily] = useState<any | null>(null);
  const [creating, setCreating] = useState(false);

  async function runWeekly() {
    setWeekly(null);
    const res = await fetch(`${(import.meta.env.VITE_API_BASE as string) || 'http://localhost:4000'}/api/agents/weekly-summary`, {
      method: 'POST', headers: { 'Content-Type':'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')||''}` }, body: JSON.stringify({})
    });
    const j = await res.json();
    setWeekly(j.summary || JSON.stringify(j));
  }

  async function runDaily() {
    setDaily(null);
    const res = await fetch(`${(import.meta.env.VITE_API_BASE as string) || 'http://localhost:4000'}/api/agents/daily-summary`, {
      method: 'POST', headers: { 'Content-Type':'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')||''}` }, body: JSON.stringify({})
    });
    const j = await res.json();
    setDaily(j);
  }

  async function createChallenges() {
    setCreating(true);
    const res = await fetch(`${(import.meta.env.VITE_API_BASE as string) || 'http://localhost:4000'}/api/agents/challenge-creator`, {
      method: 'POST', headers: { 'Content-Type':'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')||''}` }, body: JSON.stringify({})
    });
    const j = await res.json();
    alert('Created: ' + (j.created?.length || 0));
    setCreating(false);
  }

  return (
    <div style={{ marginTop: 18 }}>
      <h2>AI Agents (FinSafe-compatible)</h2>
      <div style={{ display:'flex', gap:8 }}>
        <button onClick={runWeekly}>Run Weekly Summary</button>
        <button onClick={runDaily}>Run Daily Summary</button>
        <button onClick={createChallenges} disabled={creating}>{creating ? 'Creating...' : 'Create Challenges'}</button>
      </div>

      {weekly && <div style={{ marginTop: 12 }}><h3>Weekly Summary</h3><div>{weekly}</div></div>}
      {daily && <div style={{ marginTop: 12 }}><h3>Daily Summary</h3><pre>{JSON.stringify(daily, null, 2)}</pre></div>}
    </div>
  );
}
