const mongoose = require('mongoose');

const parsedSchema = new mongoose.Schema({
  upload: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', required: true },
  sheetName: { type: String, required: true },
  headers: [String],
  columnTypes: mongoose.Schema.Types.Mixed,
  // rows holds a trimmed set of rows (do NOT store huge row arrays here in production)
  rows: [mongoose.Schema.Types.Mixed],
  summary: mongoose.Schema.Types.Mixed
}, { timestamps: true });

module.exports = mongoose.model('ParsedData', parsedSchema);
