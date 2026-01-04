import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import authRouter from './routes/auth';
import transactionsRouter from './routes/transactions';
import budgetsRouter from './routes/budgets';
import advisorRouter from './routes/advisor-ai';
import budgetBotRouter from './routes/budget-bot';
import agentsRouter from './routes/agents';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fin';
mongoose
  .connect(mongoUri)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('Mongo connection error', err));

const db = mongoose.connection;
db.on('error', (err) => console.error('Mongoose connection error event', err));
db.once('open', () => console.log('Mongoose connection open'));

app.use('/api/auth', authRouter);

app.use('/api/transactions', transactionsRouter);
app.use('/api/budgets', budgetsRouter);
app.use('/api/advisor-ai', advisorRouter);
app.use('/api/budget-bot', budgetBotRouter);
app.use('/api/agents', agentsRouter);

app.get('/health', (_req, res) => res.json({ ok: true }));

// quick DB status endpoint
app.get('/db-check', (_req, res) => {
  const state = mongoose.connection.readyState; // 0 = disconnected, 1 = connected
  res.json({ state });
});

// error handler (last middleware)
import errorHandler from './middleware/errorHandler';
import gamificationRouter, { resetRecurringChallenges } from './routes/gamification';
import cron from 'node-cron';
app.use('/api/gamification', gamificationRouter);
app.use(errorHandler);

const port = process.env.PORT || 4000;

// schedule recurring challenge resets every hour (on the hour)
try {
  cron.schedule('0 * * * *', async () => {
    try {
      const count = await resetRecurringChallenges();
      if (count && count > 0) console.log(`Reset ${count} recurring challenges`);
    } catch (err) { console.error('Error running scheduled reset', err); }
  });
} catch (err) {
  console.warn('Cron scheduler not started', err);
}

app.listen(port, () => console.log(`Backend listening on ${port}`));
