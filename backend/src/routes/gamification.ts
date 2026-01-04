import { Router } from 'express';
import authMiddleware, { AuthRequest } from '../middleware/auth';
import Challenge from '../models/Challenge';
import User from '../models/User';
import ChallengeCompletion from '../models/ChallengeCompletion';
import { requireFields } from '../middleware/validation';

const router = Router();

function recalcLevel(xp: number) {
  return Math.max(1, Math.floor(xp / 100) + 1);
}

function computeNextReset(fromDate: Date, frequency?: string) {
  if (!frequency || frequency === 'once') return undefined;
  const d = new Date(fromDate);
  d.setHours(0,0,0,0);
  if (frequency === 'daily') {
    d.setDate(d.getDate() + 1);
    return d;
  }
  if (frequency === 'weekly') {
    d.setDate(d.getDate() + 7);
    return d;
  }
  if (frequency === 'monthly') {
    d.setMonth(d.getMonth() + 1);
    d.setDate(1);
    return d;
  }
  return undefined;
}

function isSamePeriod(last?: Date | null, frequency?: string) {
  if (!last || !frequency) return false;
  const l = new Date(last);
  const now = new Date();
  if (frequency === 'daily') {
    return l.getFullYear() === now.getFullYear() && l.getMonth() === now.getMonth() && l.getDate() === now.getDate();
  }
  if (frequency === 'weekly') {
    // compare week start (Sunday)
    const startOfWeek = (d: Date) => { const a = new Date(d); a.setHours(0,0,0,0); a.setDate(a.getDate() - a.getDay()); return a.getTime(); };
    return startOfWeek(l) === startOfWeek(now);
  }
  if (frequency === 'monthly') {
    return l.getFullYear() === now.getFullYear() && l.getMonth() === now.getMonth();
  }
  return false;
}

function computePeriodKey(d: Date, frequency?: string) {
  const dt = new Date(d);
  if (!frequency || frequency === 'once') return dt.toISOString();
  if (frequency === 'daily') {
    return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
  }
  if (frequency === 'weekly') {
    // ISO week-like key: YYYY-Www (approx)
    const onejan = new Date(dt.getFullYear(),0,1);
    const days = Math.floor((dt.getTime() - onejan.getTime()) / 86400000);
    const week = Math.ceil((dt.getDay()+1 + days) / 7);
    return `${dt.getFullYear()}-W${String(week).padStart(2,'0')}`;
  }
  if (frequency === 'monthly') {
    return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}`;
  }
  return dt.toISOString();
}

// list user's challenges
router.get('/challenges', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const challenges = await Challenge.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(challenges);
  } catch (err) { next(err); }
});

// create challenge
router.post('/challenges', authMiddleware, requireFields('title'), async (req: AuthRequest, res, next) => {
  try {
    const { title, description, xpReward, frequency } = req.body;
    const now = new Date();
    const nextReset = computeNextReset(now, frequency);
    const doc = await Challenge.create({ userId: req.userId, title, description, xpReward: Number(xpReward) || 10, frequency, nextReset });
    res.status(201).json(doc);
  } catch (err) { next(err); }
});

// complete challenge and award XP
router.post('/challenges/:id/complete', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const ch = await Challenge.findOne({ _id: id, userId: req.userId });
    if (!ch) return res.status(404).json({ error: 'Challenge not found' });
    // prevent duplicate completion within same period for recurring challenges
    const now = new Date();
    if (ch.frequency && ch.frequency !== 'once') {
      if (isSamePeriod(ch.lastCompletedAt, ch.frequency)) return res.status(400).json({ error: 'Already completed for this period' });
      ch.lastCompletedAt = now;
      ch.isCompleted = true;
      // set nextReset for this run
      ch.nextReset = computeNextReset(ch.lastCompletedAt, ch.frequency);
      await ch.save();
    } else {
      if (ch.isCompleted) return res.status(400).json({ error: 'Already completed' });
      ch.isCompleted = true;
      ch.lastCompletedAt = now;
      await ch.save();
    }

    // record completion history
    const periodKey = computePeriodKey(now, ch.frequency);
    await ChallengeCompletion.create({ challengeId: ch._id, userId: req.userId, xpReward: ch.xpReward || 0, completedAt: now, periodKey });

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.xp = (user.xp || 0) + (ch.xpReward || 0);
    user.level = recalcLevel(user.xp);
    await user.save();
    res.json({ ok: true, xp: user.xp, level: user.level });
  } catch (err) { next(err); }
});

// get history for a single challenge (user scoped)
router.get('/challenges/:id/history', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const rows = await ChallengeCompletion.find({ challengeId: id, userId: req.userId }).sort({ completedAt: -1 }).limit(100);
    res.json(rows);
  } catch (err) { next(err); }
});

// get recent completions for the user
router.get('/challenges/history', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const rows = await ChallengeCompletion.find({ userId: req.userId }).sort({ completedAt: -1 }).limit(100);
    res.json(rows);
  } catch (err) { next(err); }
});

// Reset recurring challenges when their nextReset time is reached
export async function resetRecurringChallenges() {
  const now = new Date();
  const toReset = await Challenge.find({ frequency: { $in: ['daily','weekly','monthly'] }, nextReset: { $lte: now } });
  for (const ch of toReset) {
    ch.isCompleted = false;
    // compute following reset
    ch.nextReset = computeNextReset(ch.nextReset || new Date(), ch.frequency);
    await ch.save();
  }
  return toReset.length;
}

// manual trigger for resets (protected)
router.post('/challenges/reset-recurring', authMiddleware, async (_req: AuthRequest, res, next) => {
  try {
    const count = await resetRecurringChallenges();
    res.json({ ok: true, reset: count });
  } catch (err) { next(err); }
});

// award arbitrary XP
router.post('/award', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { amount } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.xp = (user.xp || 0) + Number(amount || 0);
    user.level = recalcLevel(user.xp);
    await user.save();
    res.json({ ok: true, xp: user.xp, level: user.level });
  } catch (err) { next(err); }
});

// leaderboard (top users by xp)
router.get('/leaderboard', async (_req, res, next) => {
  try {
    const users = await User.find().select('name xp level').sort({ xp: -1 }).limit(10);
    res.json(users);
  } catch (err) { next(err); }
});

export default router;
