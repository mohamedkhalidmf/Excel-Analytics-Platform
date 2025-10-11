const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const enhancedUploadController = require('../controllers/enhancedUploadController');

router.post('/', protect, enhancedUploadController.uploadAndProcess);
router.post('/url', protect, enhancedUploadController.uploadFromURL);
router.get('/', protect, enhancedUploadController.getUserUploads);
router.get('/stats', protect, enhancedUploadController.getUploadStats);
router.get('/:id', protect, enhancedUploadController.getUploadById);
router.get('/:id/data', protect, enhancedUploadController.getParsedData);
router.get('/:id/download', protect, enhancedUploadController.downloadSheet);
router.delete('/:id', protect, enhancedUploadController.deleteUpload);

module.exports = router;
