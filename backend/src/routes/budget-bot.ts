import { Router } from 'express';
import authMiddleware, { AuthRequest } from '../middleware/auth';
import Budget from '../models/Budget';
import Transaction from '../models/Transaction';
import User from '../models/User';
import fetch from 'node-fetch';

const router = Router();

// health
router.get('/', (_req, res) => res.json({ ok: true, name: 'Budget Bot (stub)' }));

async function callGemini(key: string, promptText: string) {
  const url = `https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generate?key=${encodeURIComponent(key)}`;
  const body = { prompt: { text: promptText }, temperature: 0.2 };
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  const raw = j?.candidates?.[0]?.output || j?.output?.[0]?.content || j?.response || JSON.stringify(j);
  return String(raw);
}

// suggestion endpoint: call Gemini with FinSafe prompt if user key present
router.get('/suggestions', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.userId });
    const tx = await Transaction.find({ userId: req.userId }).sort({ date: -1 }).limit(500);
    const user = await User.findById(req.userId);
    const key = user?.geminiApiKey;
    if (key) {
      try {
        const income = 0; // unknown, user data not present
        const assets = 0;
        const savingGoals: any[] = [];
        const prompt = `You are BudgetBot, a friendly and insightful AI financial advisor. Your goal is to help users create a realistic and effective monthly budget. The user is from the '${req.query.region || 'unknown'}' region and their currency is '${req.query.currency || 'USD'}'.\n\nAnalyze the user's complete financial situation based on the data below:\n- Monthly Income: ${income}\n- Total Assets: ${assets}\n- Recent Transactions: ${JSON.stringify(tx)}\n- Savings Goals: ${JSON.stringify(savingGoals)}\n\nBased on this data, generate a recommended monthly budget for the user. The budget should be broken down into the following categories: Food, Travel, Shopping, and Bills.\n\nYour response should be strict JSON with keys: { "summary": string, "recommendations": [ { "category": string, "amount": number } ] }`;
        const out = await callGemini(key, prompt);
        try {
          const parsed = JSON.parse(out);
          return res.json(parsed);
        } catch (err) {
          console.error('budget-bot parse error', err);
          // fallback to heuristic below
        }
      } catch (err) {
        console.error('budget-bot gemini error', err);
        // fall through to heuristic
      }
    }

    // fallback heuristic
    const suggestions: any[] = [];
    for (const b of budgets) {
      let spent = b.spent || 0;
      if (!b.spent) {
        const now = new Date();
        const cutoff = new Date(now);
        cutoff.setDate(now.getDate() - 90);
        spent = tx.filter(t => new Date(t.date) >= cutoff).reduce((s, t: any) => s + (t.amount || 0), 0);
      }
      if (spent > b.amount) {
        suggestions.push({ budgetId: b._id, message: `You've spent ${spent.toFixed(2)} which exceeds budget ${b.name} (${b.amount}). Consider reducing discretionary spend.` });
      }
    }
    if (suggestions.length === 0) suggestions.push({ message: 'No immediate budget issues detected.' });
    res.json({ summary: 'fallback', recommendations: suggestions });
  } catch (err) { next(err); }
});

export default router;
