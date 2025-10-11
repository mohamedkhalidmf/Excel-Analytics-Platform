const Insight = require('../models/Insight');
const ParsedData = require('../models/ParsedData');
const Upload = require('../models/Upload');
const aiService = require('../services/aiService');

// Async error handler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Generate AI insights for uploaded data
exports.generateInsights = asyncHandler(async (req, res) => {
  const { uploadId, sheetName } = req.body;
  
  if (!uploadId || !sheetName) {
    return res.status(400).json({
      success: false,
      message: 'Upload ID and sheet name are required'
    });
  }

  // Check if upload exists and belongs to user
  const upload = await Upload.findById(uploadId);
  if (!upload || !upload.user.equals(req.user._id)) {
    return res.status(404).json({
      success: false,
      message: 'Upload not found or access denied'
    });
  }

  // Check if insights already exist
  let insight = await Insight.findOne({ 
    user: req.user._id, 
    upload: uploadId, 
    sheetName 
  });

  if (insight && insight.status === 'completed') {
    return res.json({
      success: true,
      message: 'Insights already generated',
      insight
    });
  }

  // Get parsed data
  const parsedData = await ParsedData.findOne({ 
    upload: uploadId, 
    sheetName 
  });

  if (!parsedData || !parsedData.rows || parsedData.rows.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No data found for analysis'
    });
  }

  // Create or update insight record
  if (!insight) {
    insight = await Insight.create({
      user: req.user._id,
      upload: uploadId,
      sheetName,
      status: 'processing'
    });
  } else {
    insight.status = 'processing';
    await insight.save();
  }

  // Start AI analysis in background
  setImmediate(async () => {
    try {
      const analysisResult = await aiService.analyzeData(
        parsedData.rows,
        sheetName,
        upload.originalName
      );

      // Update insight with results
      await Insight.findByIdAndUpdate(insight._id, {
        ...analysisResult,
        updatedAt: new Date()
      });

    } catch (error) {
      console.error('AI Analysis failed:', error);
      await Insight.findByIdAndUpdate(insight._id, {
        status: 'failed',
        error: error.message,
        updatedAt: new Date()
      });
    }
  });

  res.json({
    success: true,
    message: 'AI analysis started',
    insightId: insight._id,
    status: 'processing'
  });
});

// Get insights for a specific upload and sheet
exports.getInsights = asyncHandler(async (req, res) => {
  const { uploadId, sheetName } = req.params;

  const insight = await Insight.findOne({
    user: req.user._id,
    upload: uploadId,
    sheetName
  }).populate('upload', 'originalName createdAt');

  if (!insight) {
    return res.status(404).json({
      success: false,
      message: 'No insights found for this data'
    });
  }

  res.json({
    success: true,
    insight
  });
});

// List all insights for the user
exports.listInsights = asyncHandler(async (req, res) => {
  const startTime = Date.now();
  const { page = 1, limit = 10, status } = req.query;
  
  const query = { user: req.user._id };
  if (status) query.status = status;

  // Pre-calculate pagination values
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 10;
  const skip = (pageNum - 1) * limitNum;

  // Parallel optimized queries
  const [insights, total] = await Promise.all([
    Insight.find(query)
      .populate('upload', 'originalName createdAt')
      .select('sheetName status summary createdAt processingTime')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip(skip)
      .lean(),
    Insight.countDocuments(query)
  ]);

  const responseTime = Date.now() - startTime;
  console.log(`🧠 Insights query: ${responseTime}ms`);

  res.json({
    success: true,
    insights,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum)
    }
  });
});

// Get insight status
exports.getInsightStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const insight = await Insight.findOne({
    _id: id,
    user: req.user._id
  }).select('status processingTime error');

  if (!insight) {
    return res.status(404).json({
      success: false,
      message: 'Insight not found'
    });
  }

  res.json({
    success: true,
    status: insight.status,
    processingTime: insight.processingTime,
    error: insight.error
  });
});

// Delete insights
exports.deleteInsight = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const insight = await Insight.findOne({
    _id: id,
    user: req.user._id
  });

  if (!insight) {
    return res.status(404).json({
      success: false,
      message: 'Insight not found'
    });
  }

  await insight.deleteOne();

  res.json({
    success: true,
    message: 'Insight deleted successfully'
  });
});

// Get AI-powered recommendations for data improvement
exports.getRecommendations = asyncHandler(async (req, res) => {
  const { uploadId } = req.params;

  const insights = await Insight.find({
    user: req.user._id,
    upload: uploadId,
    status: 'completed'
  });

  if (insights.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'No completed insights found'
    });
  }

  // Aggregate recommendations from all sheets
  const allRecommendations = insights.reduce((acc, insight) => {
    return acc.concat(insight.recommendations || []);
  }, []);

  // Remove duplicates and prioritize
  const uniqueRecommendations = [...new Set(allRecommendations)];

  res.json({
    success: true,
    recommendations: uniqueRecommendations.slice(0, 10),
    totalSheets: insights.length
  });
});

// Get data quality report
exports.getDataQualityReport = asyncHandler(async (req, res) => {
  const { uploadId } = req.params;

  const insights = await Insight.find({
    user: req.user._id,
    upload: uploadId,
    status: 'completed'
  }).populate('upload', 'originalName');

  if (insights.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'No insights available for quality report'
    });
  }

  const qualityReport = {
    uploadName: insights[0].upload.originalName,
    overallScore: 0,
    sheets: [],
    summary: {
      totalSheets: insights.length,
      totalAnomalies: 0,
      avgDataQuality: 0,
      criticalIssues: 0
    }
  };

  let totalQualityScore = 0;
  let totalAnomalies = 0;

  insights.forEach(insight => {
    const sheetQuality = insight.statistics?.dataQualityScore || 0;
    const anomalies = insight.anomalies?.length || 0;
    
    totalQualityScore += sheetQuality;
    totalAnomalies += anomalies;

    qualityReport.sheets.push({
      sheetName: insight.sheetName,
      qualityScore: sheetQuality,
      anomalies: anomalies,
      missingDataPercentage: insight.statistics?.missingDataPercentage || 0,
      recommendations: insight.recommendations?.slice(0, 3) || []
    });
  });

  qualityReport.overallScore = Math.round(totalQualityScore / insights.length);
  qualityReport.summary.avgDataQuality = qualityReport.overallScore;
  qualityReport.summary.totalAnomalies = totalAnomalies;
  qualityReport.summary.criticalIssues = insights.filter(i => 
    (i.statistics?.dataQualityScore || 100) < 70
  ).length;

  res.json({
    success: true,
    qualityReport
  });
});
