import React, { useEffect, useState } from 'react';
import { getBudgets, createBudget, deleteBudget } from '../api';
import { motion } from 'framer-motion'

export default function Budgets() {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res: any = await getBudgets();
    if (res && res.error) { setError(res.error); setBudgets([]); } else { setError(null); setBudgets(res); }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const a = parseFloat(amount);
    if (!name) { setError('Name required'); return; }
    if (isNaN(a)) { setError('Amount required'); return; }
    const res: any = await createBudget({ name, amount: a });
    if (res && res.error) { setError(res.error); return; }
    setName(''); setAmount('');
    load();
  }

  async function handleDelete(id: string) {
    setError(null);
    const res: any = await deleteBudget(id);
    if (res && res.error) { setError(res.error); return; }
    load();
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Budgets</h2>
        <div className="text-sm text-slate-500">Overview</div>
      </div>
      {error && <div className="text-red-600 mt-2">{error}</div>}

      <form onSubmit={handleCreate} className="mt-3 flex gap-2 flex-wrap items-end">
        <input className="p-2 border rounded-md" placeholder="name" value={name} onChange={e => setName(e.target.value)} />
        <input className="p-2 border rounded-md" placeholder="amount" value={amount} onChange={e => setAmount(e.target.value)} />
        <button className="ripple bg-sky-600 text-white px-3 py-2 rounded-md" type="submit">Add</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
        {budgets.map(b => (
          <motion.div key={b._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.02 }} transition={{ duration: 0.18 }} className="card">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">{b.name}</div>
              <div className="text-lg font-semibold">${b.amount}</div>
            </div>
            <div className="mt-3 flex justify-end">
              <button className="text-sm text-slate-600" onClick={() => handleDelete(b._id)}>Delete</button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
