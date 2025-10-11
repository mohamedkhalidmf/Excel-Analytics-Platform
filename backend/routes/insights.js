const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const insightsController = require('../controllers/insightsController');

// Generate AI insights for uploaded data
router.post('/generate', protect, insightsController.generateInsights);

// Get insights for specific upload and sheet
router.get('/:uploadId/:sheetName', protect, insightsController.getInsights);

// List all insights for user
router.get('/', protect, insightsController.listInsights);

// Get insight processing status
router.get('/status/:id', protect, insightsController.getInsightStatus);

// Delete insight
router.delete('/:id', protect, insightsController.deleteInsight);

// Get AI recommendations for data improvement
router.get('/recommendations/:uploadId', protect, insightsController.getRecommendations);

// Get data quality report
router.get('/quality-report/:uploadId', protect, insightsController.getDataQualityReport);

module.exports = router;
