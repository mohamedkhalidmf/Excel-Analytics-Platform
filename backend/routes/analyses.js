const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const analysesCtrl = require('../controllers/analysesController');

router.post('/', protect, analysesCtrl.createAnalysis);
router.get('/', protect, analysesCtrl.listAnalyses);
router.get('/:id', protect, analysesCtrl.getAnalysis); // returns metadata
router.get('/:id/image', protect, analysesCtrl.getAnalysisImage); // serve PNG file
router.delete('/:id', protect, analysesCtrl.deleteAnalysis);
router.delete('/', protect, analysesCtrl.deleteAllAnalyses);


module.exports = router;
