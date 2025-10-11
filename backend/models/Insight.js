const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  upload: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', required: true },
  sheetName: { type: String, required: true },
  
  // AI-generated insights
  summary: { type: String }, // Overall data summary
  keyFindings: [{ type: String }], // Key insights discovered
  recommendations: [{ type: String }], // AI recommendations
  
  // Statistical analysis
  statistics: {
    totalRows: Number,
    totalColumns: Number,
    numericColumns: [String],
    categoricalColumns: [String],
    missingDataPercentage: Number,
    dataQualityScore: Number
  },
  
  // Trend analysis
  trends: [{
    column: String,
    trendType: { type: String, enum: ['increasing', 'decreasing', 'stable', 'volatile'] },
    confidence: Number,
    description: String
  }],
  
  // Anomaly detection
  anomalies: [{
    column: String,
    rowIndex: Number,
    value: mongoose.Schema.Types.Mixed,
    expectedValue: mongoose.Schema.Types.Mixed,
    severity: { type: String, enum: ['low', 'medium', 'high'] },
    description: String
  }],
  
  // Correlations
  correlations: [{
    column1: String,
    column2: String,
    coefficient: Number,
    strength: { type: String, enum: ['weak', 'moderate', 'strong'] },
    description: String
  }],
  
  // Predictions
  predictions: [{
    column: String,
    predictedValues: [Number],
    confidence: Number,
    model: String,
    description: String
  }],
  
  // Processing status
  status: { 
    type: String, 
    enum: ['processing', 'completed', 'failed'], 
    default: 'processing' 
  },
  processingTime: Number, // in milliseconds
  
  // AI model information
  aiModel: {
    provider: { type: String, default: 'openai' },
    model: { type: String, default: 'gpt-4' },
    version: String,
    tokensUsed: Number
  }
}, { timestamps: true });

// Index for efficient queries
insightSchema.index({ user: 1, upload: 1 });
insightSchema.index({ status: 1 });
insightSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Insight', insightSchema);
