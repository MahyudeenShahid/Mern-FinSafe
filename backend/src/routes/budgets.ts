import { Router } from 'express';
import Budget from '../models/Budget';
import authMiddleware, { AuthRequest } from '../middleware/auth';
import { requireFields, requireNumber } from '../middleware/validation';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(budgets);
  } catch (err) { next(err); }
});

router.post('/', authMiddleware, requireFields('name'), requireNumber('amount'), async (req: AuthRequest, res, next) => {
  try {
    const { name, amount, period } = req.body;
    const doc = await Budget.create({ userId: req.userId, name, amount: Number(amount), period });
    res.status(201).json(doc);
  } catch (err) { next(err); }
});

router.put('/:id', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const update = req.body;
    const doc = await Budget.findOneAndUpdate({ _id: id, userId: req.userId }, update, { new: true });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json(doc);
  } catch (err) { next(err); }
});

router.delete('/:id', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const doc = await Budget.findOneAndDelete({ _id: id, userId: req.userId });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
