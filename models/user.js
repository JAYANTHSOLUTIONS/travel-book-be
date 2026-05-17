import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your full name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide an email address'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Please fill a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Please provide a secure password'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  role: {
    type: String,
    enum: ['customer', 'vendor', 'admin'],
    default: 'customer'
  },
  phoneNumber: {
    type: String,
    trim: true
  }
}, { timestamps: true });

// Pre-save hook: Hash passwords automatically before saving to MongoDB
// Pre-save hook: Note that 'next' is completely removed from the arguments
UserSchema.pre('save', async function () {
  // If the password hasn't been modified, exit the execution block early
  if (!this.isModified('password')) return;

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    // No next() call is needed here! Mongoose proceeds when the async function resolves.
  } catch (error) {
    throw new Error(error); // Throwing an error automatically halts saving and passes it to Express
  }
});

// Instance method: Safely compare plain text input with the database hash
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', UserSchema);