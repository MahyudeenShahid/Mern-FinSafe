import { Request, Response, NextFunction } from 'express';

export function requireFields(...fields: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const missing = fields.filter(f => req.body[f] === undefined || req.body[f] === null || req.body[f] === '');
    if (missing.length) return res.status(400).json({ error: `Missing fields: ${missing.join(', ')}` });
    next();
  };
}

export function requireNumber(field: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const v = req.body[field];
    if (v === undefined || v === null || v === '') return res.status(400).json({ error: `${field} is required` });
    const n = Number(v);
    if (Number.isNaN(n)) return res.status(400).json({ error: `${field} must be a number` });
    next();
  };
}
