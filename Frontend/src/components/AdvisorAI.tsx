import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion'
import { advisorQuery, getAdvisorHistory, saveGeminiKey, hasGeminiKey } from '../api';

export default function AdvisorAI() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [hasKey, setHasKey] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  async function submit() {
    setLoading(true);
    try {
      const res: any = await advisorQuery(prompt);
      if (res && res.error) setResponse(res.error);
      else setResponse(res.response || 'OK');
      loadHistory();
    } catch (err: any) {
      setResponse(String(err));
    } finally { setLoading(false); }
  }

  async function loadHistory() {
    const res: any = await getAdvisorHistory();
    if (res && res.error) setHistory([]);
    else setHistory(res || []);
  }

  async function checkKey() {
    const res: any = await hasGeminiKey();
    if (res && res.error) setHasKey(false);
    else setHasKey(!!res.hasKey);
  }

  async function saveKey() {
    setSavingKey(true);
    const res: any = await saveGeminiKey(keyInput || null);
    setSavingKey(false);
    if (res && res.error) alert(res.error);
    else { setKeyInput(''); checkKey(); }
  }

  useEffect(() => { loadHistory(); }, []);

  useEffect(() => { checkKey(); }, []);

  useEffect(() => {
    // draw a tiny bar chart summary of recent queries using canvas (no external deps)
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const counts: Record<string, number> = {};
    history.slice(-7).forEach(h => {
      const d = new Date(h.createdAt).toLocaleDateString();
      counts[d] = (counts[d] || 0) + 1;
    });
    const labels = Object.keys(counts);
    const values = labels.map(l => counts[l]);
    // draw
    const w = canvas.width = 400;
    const h = canvas.height = 120;
    ctx.clearRect(0,0,w,h);
    const max = Math.max(1, ...values);
    const barW = Math.max(12, (w - (labels.length+1)*8) / Math.max(1, labels.length));
    labels.forEach((lab, i) => {
      const val = values[i];
      const x = 8 + i*(barW + 8);
      const barH = (val / max) * (h - 30);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(x, h - barH - 20, barW, barH);
      ctx.fillStyle = '#0f172a';
      ctx.font = '10px sans-serif';
      ctx.fillText(String(val), x + 4, h - barH - 24);
      ctx.fillText(lab, x, h - 4);
    });
  }, [history]);

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }} className="mt-4">
      <div className="flex items-start gap-6">
        <div className="flex-1 card">
          <h2 className="text-lg font-semibold">Advisor AI</h2>
          <textarea rows={4} className="w-full mt-3 p-2 border rounded-md" value={prompt} onChange={e => setPrompt(e.target.value)} />
          <div className="mt-3 flex items-center gap-2">
            <motion.button whileTap={{ scale: 0.985 }} className="ripple bg-sky-600 text-white px-4 py-2 rounded-md hover:shadow-lg transition" onClick={submit} disabled={loading || !prompt}>{loading ? 'Thinking...' : 'Ask'}</motion.button>
            <div className="text-sm text-slate-500">Use natural language to ask for financial advice.</div>
          </div>
          {response && <div className="mt-3 whitespace-pre-wrap text-sm bg-slate-50 p-3 rounded-md">{response}</div>}
        </div>

        <aside className="w-80">
          <div className="card mb-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">Recent activity</div>
              <div className="text-xs text-slate-500">Last 7</div>
            </div>
            <canvas ref={canvasRef} className="mt-3 w-full" />
          </div>

          <motion.div layout className="card">
            <div className="text-sm font-medium mb-2">Gemini API Key</div>
            <div className="text-sm text-slate-600 mb-2">Stored key: <span className="font-medium">{hasKey ? 'Yes' : 'No'}</span></div>
            <input className="w-full p-2 border rounded-md" placeholder="Paste Gemini API key" value={keyInput} onChange={e => setKeyInput(e.target.value)} />
            <div className="flex items-center gap-2 mt-2">
              <motion.button whileTap={{ scale: 0.97 }} className="ripple bg-slate-800 text-white px-3 py-1 rounded-md" onClick={saveKey} disabled={savingKey}>{savingKey ? 'Saving...' : 'Save Key'}</motion.button>
            </div>
            <div className="text-xs text-slate-500 mt-2">Keys are stored in your account. For production use a secrets manager.</div>
          </motion.div>
        </aside>
      </div>

      <div className="mt-6">
        <h3 className="text-base font-semibold mb-2">Recent Queries</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {history.map(h => (
            <div key={h._id} className="card hover-reveal">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">{new Date(h.createdAt).toLocaleString()}</div>
                <div className="text-xs text-slate-500">{h.response ? 'Answered' : 'Pending'}</div>
              </div>
              <div className="mt-2 text-sm text-slate-700">{h.prompt}</div>
              <div className="reveal mt-3 text-sm text-slate-600">{h.response}</div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
