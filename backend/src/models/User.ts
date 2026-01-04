import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 }
  ,
  // optional per-user Gemini API key (store encrypted or use a secrets store in production)
  geminiApiKey: { type: String }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
