import mongoose from 'mongoose'

const schema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      maxlength: 120,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email'],
    },
    subject: { type: String, trim: true, maxlength: 120, default: '' },
    message: { type: String, required: [true, 'Message is required'], trim: true, maxlength: 3000 },
  },
  { timestamps: true },
)

export default mongoose.model('Message', schema)
