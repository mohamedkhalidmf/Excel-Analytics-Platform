const mongoose = require('mongoose');

const sheetSchema = new mongoose.Schema({
  name: { type: String },
  headers: [String],
  rowCount: Number,
  columnCount: Number,
  columnTypes: mongoose.Schema.Types.Mixed,
  sampleRows: [mongoose.Schema.Types.Mixed],
  summary: mongoose.Schema.Types.Mixed
}, { _id: false });

const uploadSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalName: String,
  filename: String,
  path: String,
  size: Number,
  mimetype: String, // Changed from mimeType to match controller
  status: { 
    type: String, 
    enum: ['processing', 'parsed', 'failed'], 
    default: 'processing' 
  },
  sheets: [sheetSchema],
  summary: mongoose.Schema.Types.Mixed,
  error: String,
  uploadedAt: { type: Date, default: Date.now },
  processedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Upload', uploadSchema);
