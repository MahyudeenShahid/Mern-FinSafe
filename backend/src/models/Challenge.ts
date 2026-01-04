import mongoose from 'mongoose';

const challengeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  title: { type: String, required: true },
  description: { type: String },
  xpReward: { type: Number, default: 10 },
  isCompleted: { type: Boolean, default: false },
  frequency: { type: String, enum: ['daily','weekly','monthly','once'], default: 'once' },
  // recurrence helpers
  lastCompletedAt: { type: Date },
  nextReset: { type: Date }
}, { timestamps: true });

const Challenge = mongoose.model('Challenge', challengeSchema);
export default Challenge;
