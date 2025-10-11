const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  upload: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload' }, // optional reference
  sheetName: { type: String },
  chartType: { type: String }, // bar, line, pie, scatter, 3d-column
  xField: { type: String },
  yField: { type: String },
  config: { type: mongoose.Schema.Types.Mixed }, // store options/params
  imagePath: { type: String }, // saved PNG path (optional)
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);
