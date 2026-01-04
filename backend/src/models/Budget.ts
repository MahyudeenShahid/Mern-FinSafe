import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  name: { type: String, required: true },
  amount: { type: Number, required: true },
  period: { type: String, default: 'monthly' },
  spent: { type: Number, default: 0 }
}, { timestamps: true });

const Budget = mongoose.model('Budget', budgetSchema);
export default Budget;
