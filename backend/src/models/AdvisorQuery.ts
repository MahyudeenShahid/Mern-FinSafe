import mongoose from 'mongoose';

const advisorQuerySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  prompt: { type: String, required: true },
  response: { type: String },
  metadata: { type: Object }
}, { timestamps: true });

const AdvisorQuery = mongoose.model('AdvisorQuery', advisorQuerySchema);
export default AdvisorQuery;
