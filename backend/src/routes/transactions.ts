
import { Router } from 'express';
import Transaction from '../models/Transaction';
import authMiddleware, { AuthRequest } from '../middleware/auth';
import { requireNumber } from '../middleware/validation';

const router = Router();

// Protected: list transactions for user
router.get('/', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const tx = await Transaction.find({ userId: req.userId }).sort({ date: -1 });
    res.json(tx);
  } catch (err) { next(err); }
});

router.post('/', authMiddleware, requireNumber('amount'), async (req: AuthRequest, res, next) => {
  try {
    const { amount, category, note, date } = req.body;
    const doc = await Transaction.create({ userId: req.userId, amount: Number(amount), category, note, date });
    res.status(201).json(doc);
  } catch (err) { next(err); }
});

router.delete('/:id', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const doc = await Transaction.findOneAndDelete({ _id: id, userId: req.userId });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
