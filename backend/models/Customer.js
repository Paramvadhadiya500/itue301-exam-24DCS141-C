const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is not valid'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // never returned unless explicitly requested
    },
    phone: { type: String, match: [/^[0-9]{10}$/, 'Phone must be 10 digits'] },
    role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
  },
  { timestamps: true, collection: 'customers' }
);

// Extra safety: strip password from any JSON output
customerSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Customer', customerSchema);
