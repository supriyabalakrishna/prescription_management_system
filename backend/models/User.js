const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['doctor', 'patient', 'admin'], required: true },
  specialization: { type: String }, // for doctors
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function (next) {
  // Use promise-based middleware (no `next`) for Mongoose v9 compatibility.
  // When Mongoose treats this as async middleware, `next` may be undefined.
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
