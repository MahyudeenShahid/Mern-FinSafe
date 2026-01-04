import React, { useEffect, useState } from 'react';
import { getTransactions, createTransaction, deleteTransaction } from '../api';
import Dashboard from './Dashboard';
import { motion } from 'framer-motion'

type ErrorState = string | null;

export default function Transactions() {
  const [tx, setTx] = useState<any[]>([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');

  async function load() {
    const data: any = await getTransactions();
    if (data && data.error) {
      setError(data.error);
      setTx([]);
    } else {
      setError(null);
      setTx(Array.isArray(data) ? data : []);
    }
  }

  useEffect(() => { load(); }, []);

  const [error, setError] = useState<ErrorState>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const a = parseFloat(amount);
    if (isNaN(a)) { setError('Amount must be a number'); return; }
    const res: any = await createTransaction({ amount: a, category, note });
    if (res && res.error) { setError(res.error); return; }
    setAmount(''); setCategory(''); setNote('');
    load();
  }

  async function handleDelete(id: string) {
    setError(null);
    const res: any = await deleteTransaction(id);
    if (res && res.error) { setError(res.error); return; }
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Transactions</h2>
        <div className="text-sm text-slate-500">Recent</div>
      </div>
      {error && <div className="text-red-600 mt-2">{error}</div>}

      <form onSubmit={handleCreate} className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
        <input className="p-2 border rounded-md" placeholder="amount" value={amount} onChange={e => setAmount(e.target.value)} />
        <input className="p-2 border rounded-md" placeholder="category" value={category} onChange={e => setCategory(e.target.value)} />
        <input className="p-2 border rounded-md" placeholder="note" value={note} onChange={e => setNote(e.target.value)} />
        <button className="ripple bg-sky-600 text-white px-3 py-2 rounded-md" type="submit">Add</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
        {tx.map(t => (
          <motion.div key={t._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.02 }} transition={{ duration: 0.18 }} className="card">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">{new Date(t.date).toLocaleDateString()}</div>
              <div className="text-sm text-slate-500">{t.category}</div>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="text-lg font-semibold">${t.amount}</div>
              <div className="flex items-center gap-2">
                <button className="text-sm text-slate-600" onClick={() => handleDelete(t._id)}>Delete</button>
              </div>
            </div>
            {t.note && <div className="mt-2 text-sm text-slate-600">{t.note}</div>}
          </motion.div>
        ))}
      </div>

      <div className="mt-6">
        <Dashboard transactions={tx} />
      </div>
    </div>
  );
}
