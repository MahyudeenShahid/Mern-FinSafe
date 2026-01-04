import mongoose from 'mongoose';

const completionSchema = new mongoose.Schema({
  challengeId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Challenge' },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  xpReward: { type: Number, default: 0 },
  completedAt: { type: Date, default: () => new Date() },
  periodKey: { type: String } // e.g. 2026-01-03 for daily, 2026-W01 for weekly, 2026-01 for monthly
}, { timestamps: true });

const ChallengeCompletion = mongoose.model('ChallengeCompletion', completionSchema);
export default ChallengeCompletion;
