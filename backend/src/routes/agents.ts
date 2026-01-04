import { Router } from 'express';
import authMiddleware, { AuthRequest } from '../middleware/auth';
import Transaction from '../models/Transaction';
import Budget from '../models/Budget';
import Challenge from '../models/Challenge';
import User from '../models/User';
import AdvisorQuery from '../models/AdvisorQuery';
import fetch from 'node-fetch';
import advisorWeeklyPrompt from '../prompts/advisorWeekly';
import dailySummaryPrompt from '../prompts/dailySummary';
import challengeCreatorPrompt from '../prompts/challengeCreator';

const router = Router();

async function callGemini(key: string, promptText: string) {
  const url = `https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generate?key=${encodeURIComponent(key)}`;
  const body = { prompt: { text: promptText }, temperature: 0.2 };
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  // try common paths
  const raw = j?.candidates?.[0]?.output || j?.output?.[0]?.content || j?.response || JSON.stringify(j);
  return String(raw);
}

// Helper: simple weekly summary from recent transactions
router.post('/weekly-summary', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { question, region, currency } = req.body;
    const tx = await Transaction.find({ userId: req.userId }).sort({ date: -1 }).limit(200);
    const total = tx.reduce((s, t: any) => s + (t.amount || 0), 0);
    const top = tx.slice(0,10).map((t:any) => ({ amount: t.amount, category: t.category, note: t.note }));

    const user = await User.findById(req.userId);
    const key = user?.geminiApiKey;
    let summary = `Weekly summary: ${tx.length} recent transactions totalling ${total.toFixed(2)} ${currency||''}. Top items: ${JSON.stringify(top.slice(0,3))}`;
    if (key) {
      try {
        const budgets = await Budget.find({ userId: req.userId });
        const savingGoals: any[] = [];
        const finPrompt = advisorWeeklyPrompt({ transactions: tx.slice(0,50), budgets, savingGoals, question, region, currency });
        const out = await callGemini(key, finPrompt);
        try {
          const parsed = JSON.parse(out);
          if (parsed && parsed.summary) summary = parsed.summary;
          else summary = out;
        } catch {
          summary = out;
        }
      } catch (err) { console.error('agents weekly proxy error', err); }
    }

    await AdvisorQuery.create({ userId: req.userId, prompt: `weekly-summary:${question||''}`, response: summary });
    res.json({ summary });
  } catch (err) { next(err); }
});

// Daily summary
router.post('/daily-summary', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { region, currency } = req.body;
    const now = new Date();
    const start = new Date(now); start.setHours(0,0,0,0);
    const tx = await Transaction.find({ userId: req.userId, date: { $gte: start } }).sort({ date: -1 });
    const todayTotal = tx.reduce((s:any,t:any)=> s + (t.amount||0), 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthTx = await Transaction.find({ userId: req.userId, date: { $gte: monthStart } });
    const monthTotal = monthTx.reduce((s:any,t:any)=> s + (t.amount||0), 0);
    let summary = `Today: ${todayTotal.toFixed(2)} ${currency||''}. Month-to-date: ${monthTotal.toFixed(2)} ${currency||''}.`;
    let quote = 'Small sacrifices today lead to big savings tomorrow.';
    const user = await User.findById(req.userId);
    const key = user?.geminiApiKey;
    if (key) {
      try {
        const finPrompt = dailySummaryPrompt({ transactions: tx.slice(0,50), region, currency });
        const out = await callGemini(key, finPrompt);
        try {
          const parsed = JSON.parse(out);
          if (parsed.summary) summary = parsed.summary;
          if (parsed.quote) quote = parsed.quote;
        } catch {
          summary = out;
        }
      } catch (err) { console.error('agents daily proxy error', err); }
    }
    await AdvisorQuery.create({ userId: req.userId, prompt: 'daily-summary', response: summary });
    res.json({ summary, quote });
  } catch (err) { next(err); }
});

// Challenge creator: suggest challenges based on budgets and transactions
router.post('/challenge-creator', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.userId });
    const tx = await Transaction.find({ userId: req.userId }).sort({ date: -1 }).limit(200);
    const created: any[] = [];
    const user = await User.findById(req.userId);
    const key = user?.geminiApiKey;
    if (key) {
      try {
        const prompt = challengeCreatorPrompt({ budgets, transactions: tx.slice(0,200) });
        const out = await callGemini(key, prompt);
        // try to parse array
        try {
          const arr = JSON.parse(out);
          if (Array.isArray(arr)) {
            for (const c of arr) {
              if (c && c.title) {
                const ch = await Challenge.create({ userId: req.userId, title: c.title, description: c.description || '', xpReward: Number(c.xpReward) || 10, frequency: c.frequency || 'once' });
                created.push(ch);
              }
            }
          }
        } catch (err) {
          console.error('parse challenge creator response failed', err, out);
        }
      } catch (err) { console.error('agents challenge-creator proxy error', err); }
    }
    // fallback: if none created, add a default
    if (created.length === 0) {
      const ch = await Challenge.create({ userId: req.userId, title: 'Check subscriptions', description: 'Review and cancel unused subscriptions this week.', xpReward: 15, frequency: 'weekly' });
      created.push(ch);
    }
    res.json({ created });
  } catch (err) { next(err); }
});

export default router;
