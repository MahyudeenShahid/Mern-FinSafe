import { Request, Response, NextFunction } from 'express';

export default function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error('Unhandled error:', err instanceof Error ? err.stack || err.message : err);
  if (res.headersSent) return;
  const status = err && err.statusCode && Number(err.statusCode) || 500;
  const message = err && err.message ? err.message : 'Internal server error';
  res.status(status).json({ error: message });
}
