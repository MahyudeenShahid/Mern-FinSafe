import { Router } from 'express';
import authMiddleware, { AuthRequest } from '../middleware/auth';
import AdvisorQuery from '../models/AdvisorQuery';
import Transaction from '../models/Transaction';
import Budget from '../models/Budget';
import User from '../models/User';
import fetch from 'node-fetch';
import advisorQueryPrompt from '../prompts/advisorQuery';

async function callGemini(key: string, promptText: string) {
  const url = `https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generate?key=${encodeURIComponent(key)}`;
  const body = { prompt: { text: promptText }, temperature: 0.2 };
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  const raw = j?.candidates?.[0]?.output || j?.output?.[0]?.content || j?.response || JSON.stringify(j);
  return String(raw);
}

const router = Router();

// simple health
router.get('/', (_req, res) => res.json({ ok: true, name: 'Advisor AI (stub)' }));

// accept a prompt, run simple analysis and save
router.post('/query', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt required' });

    // basic heuristic: if prompt mentions 'spend' or 'budget', summarize recent transactions
    const userId = req.userId;
    // If user has a stored Gemini key, proxy request to Gemini generative API
    const user = await User.findById(userId);
    let response = 'This is a stubbed advisor response.';
    const geminiKey = (req.body.geminiKey as string) || user?.geminiApiKey;
    if (geminiKey) {
      try {
        // build contextual prompt and proxy
        const transactions = await Transaction.find({ userId }).sort({ date: -1 }).limit(50);
        const budgets = await Budget.find({ userId });
        const savingGoals: any[] = [];
        const promptText = advisorQueryPrompt({ prompt, transactions, budgets, savingGoals, region: req.body.region, currency: req.body.currency });
        const out = await callGemini(geminiKey, promptText);
        // try parse JSON candidate
        try { response = JSON.parse(out).response || JSON.parse(out).summary || out; } catch { response = out; }
      } catch (err) {
        console.error('Gemini proxy error', err);
        response = 'Gemini API proxy failed; falling back to local stub.';
      }
    } else {
      if (/spend|budget|overspend/i.test(prompt)) {
        const tx = await Transaction.find({ userId }).sort({ date: -1 }).limit(10);
        const total = tx.reduce((s, t: any) => s + (t.amount || 0), 0);
        response = `I see ${tx.length} recent transactions totaling ${total.toFixed(2)}. Consider reviewing budget categories.`;
      }
    }

    const doc = await AdvisorQuery.create({ userId, prompt, response });
    res.json({ ok: true, id: doc._id, response });
  } catch (err) { next(err); }
});

// save or remove user's Gemini key (POST with { key } to save, { key: null } to delete)
router.post('/key', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { key } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.geminiApiKey = key || undefined;
    await user.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// get whether user has stored key
router.get('/key', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const user = await User.findById(req.userId).select('geminiApiKey');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ hasKey: !!user.geminiApiKey });
  } catch (err) { next(err); }
});

// list recent queries for user
router.get('/history', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const rows = await AdvisorQuery.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50);
    res.json(rows);
  } catch (err) { next(err); }
});

export default router;
