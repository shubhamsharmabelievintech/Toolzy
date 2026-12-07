import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  tool: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
})

export default mongoose.model('ToolStat', schema)
