import mongoose from 'mongoose'
import { createApp } from './app.js'

const PORT = process.env.PORT || 5000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/believintech-tools'

// Without this, queries wait silently while the database is down.
mongoose.set('bufferCommands', false)

createApp().listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection failed:', err.message))
