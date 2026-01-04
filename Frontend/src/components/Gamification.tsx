import React, { useEffect, useState } from 'react';
import { getChallenges, createChallenge, completeChallenge, getLeaderboard } from '../api';

export default function Gamification() {
  const [challenges, setChallenges] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [frequency, setFrequency] = useState('once');
  const [error, setError] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  async function load() {
    const res: any = await getChallenges();
    if (res && res.error) { setError(res.error); setChallenges([]); } else { setError(null); setChallenges(res); }
    const lb: any = await getLeaderboard();
    if (lb && lb.error) { /* ignore */ } else { setLeaderboard(lb); }
    const myc: any = await getMyCompletions();
    if (myc && myc.error) { /* ignore */ } else { setHistory(myc); }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (!title) { setError('Title required'); return; }
    const res: any = await createChallenge({ title, description: desc, frequency });
    if (res && res.error) { setError(res.error); return; }
    setTitle(''); setDesc(''); load();
  }

  async function handleComplete(id: string) {
    setError(null);
    const res: any = await completeChallenge(id);
    if (res && res.error) { setError(res.error); return; }
    load();
  }

  async function viewHistory(id: string) {
    setError(null);
    const res: any = await getChallengeHistory(id);
    if (res && res.error) { setError(res.error); return; }
    setHistory(res);
  }

  return (
    <div style={{ marginTop: 18 }}>
      <h2>Gamification</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <form onSubmit={handleCreate} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input placeholder="title" value={title} onChange={e => setTitle(e.target.value)} />
        <input placeholder="description" value={desc} onChange={e => setDesc(e.target.value)} />
        <select value={frequency} onChange={e => setFrequency(e.target.value)}>
          <option value="once">Once</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
        <button type="submit">Create</button>
      </form>

      <h3>Your Challenges</h3>
      <ul>
        {challenges.map(c => (
          <li key={c._id}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <strong>{c.title}</strong>
              <span>({c.frequency || 'once'})</span>
              <span>{c.isCompleted ? 'Done' : <button onClick={() => handleComplete(c._id)}>Complete</button>}</span>
            </div>
            <div style={{ fontSize: 12, color: '#555' }}>
              {c.lastCompletedAt && <div>Last completed: {new Date(c.lastCompletedAt).toLocaleString()}</div>}
              {c.nextReset && <div>Next reset: {new Date(c.nextReset).toLocaleString()}</div>}
              {c.description && <div>{c.description}</div>}
            </div>
          </li>
        ))}
      </ul>

      <h3>Leaderboard</h3>
      <ol>
        {leaderboard.map(u => (<li key={u._id}>{u.name || u.email} — XP: {u.xp} — Lvl: {u.level}</li>))}
      </ol>

      <h3>Recent Completions</h3>
      <ul>
        {history.map(h => (
          <li key={h._id}>{new Date(h.completedAt).toLocaleString()} — Challenge: {String(h.challengeId)} — XP: {h.xpReward} — {h.periodKey}</li>
        ))}
      </ul>
    </div>
  );
}
