const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const Upload = require('../models/Upload');
const ParsedData = require('../models/ParsedData');
const enhancedParseService = require('../services/enhancedParseService');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-excel', // .xls
    'text/csv', // .csv
    'application/csv'
  ];

  const allowedExtensions = ['.xlsx', '.xls', '.csv'];
  const fileExtension = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only Excel (.xlsx, .xls) and CSV files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB limit
    files: 1
  }
});

class EnhancedUploadController {
  /**
   * Upload from URL
   */
  async uploadFromURL(req, res) {
    try {
      const { url } = req.body;
      
      if (!url) {
        return res.status(400).json({
          success: false,
          message: 'URL is required'
        });
      }

      // Production URL import functionality
      
      // Validate URL
      const urlPattern = /^https?:\/\/.+\.(csv|xlsx|xls)$/i;
      if (!urlPattern.test(url)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid URL. Please provide a direct link to a CSV, XLS, or XLSX file.'
        });
      }

      // Download file from URL
      const response = await axios({
        method: 'GET',
        url: url,
        responseType: 'stream',
        timeout: 30000, // 30 second timeout
        maxContentLength: 20 * 1024 * 1024, // 20MB limit
        headers: {
          'User-Agent': 'SheeTora-Analytics/1.0'
        }
      });

      // Create temporary file
      const uploadDir = path.join(__dirname, '../../uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const fileName = `url-import-${Date.now()}-${Math.round(Math.random() * 1E9)}.${url.split('.').pop()}`;
      const filePath = path.join(uploadDir, fileName);
      
      // Save file
      const writer = fs.createWriteStream(filePath);
      response.data.pipe(writer);

      await new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });

      // Get file stats
      const stats = fs.statSync(filePath);
      const originalName = url.split('/').pop() || 'imported-file';

      // Create upload record
      const uploadRecord = new Upload({
        user: req.user._id,
        originalName: originalName,
        filename: fileName,
        size: stats.size,
        mimetype: response.headers['content-type'] || 'application/octet-stream',
        path: filePath,
        status: 'processing',
        uploadedAt: new Date(),
        source: 'url',
        sourceUrl: url
      });

      await uploadRecord.save();

      // Process file
      try {
        const parseResult = await enhancedParseService.parseFile(filePath, {
          maxRows: 1000,
          inferTypes: true,
          sanitizeHeaders: true,
          generateSummary: true
        });

        // Update upload record
        uploadRecord.sheets = parseResult.sheets.map(sheet => ({
          name: sheet.name,
          rowCount: sheet.rowCount,
          columnCount: sheet.columnCount,
          headers: sheet.headers,
          columnTypes: sheet.columnTypes,
          sampleRows: sheet.sampleRows.slice(0, 5)
        }));
        uploadRecord.summary = parseResult.summary;
        uploadRecord.status = 'parsed';
        uploadRecord.processedAt = new Date();

        await uploadRecord.save();

        // Store parsed data
        for (const sheet of parseResult.sheets) {
          const parsedData = new ParsedData({
            upload: uploadRecord._id,
            sheetName: sheet.name,
            rows: sheet.rows.slice(0, 100),
            headers: sheet.headers,
            columnTypes: sheet.columnTypes,
            summary: sheet.summary
          });
          await parsedData.save();
        }

        res.status(201).json({
          success: true,
          message: 'File imported from URL and processed successfully',
          upload: uploadRecord
        });

      } catch (parseError) {
        // Clean up on parse error
        uploadRecord.status = 'failed';
        uploadRecord.error = parseError.message;
        await uploadRecord.save();

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }

        res.status(400).json({
          success: false,
          message: 'Failed to process imported file',
          error: parseError.message
        });
      }

    } catch (error) {
      console.error('URL upload error:', error);
      res.status(500).json({
        success: false,
        message: 'URL upload failed',
        error: error.message
      });
    }
  }

  /**
   * Upload and process file
   */
  async uploadAndProcess(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      const filePath = req.file.path;
      const userId = req.user._id;

      // Create upload record
      const uploadRecord = new Upload({
        user: userId,
        originalName: req.file.originalname,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
        path: filePath,
        status: 'processing',
        uploadedAt: new Date()
      });

      await uploadRecord.save();

      // Ultra-fast file processing for immediate response
      try {
        const parseResult = await enhancedParseService.parseFile(filePath, {
          maxRows: 100, // Reduced for speed
          inferTypes: false, // Skip type inference for speed
          sanitizeHeaders: true,
          generateSummary: false // Skip summary for speed
        });

        // Update upload record with basic info
        uploadRecord.sheets = parseResult.sheets.map(sheet => ({
          name: sheet.name,
          rowCount: sheet.rowCount,
          columnCount: sheet.columnCount,
          headers: sheet.headers,
          columnTypes: sheet.columnTypes,
          sampleRows: sheet.sampleRows.slice(0, 5) // Just 5 sample rows for preview
        }));
        uploadRecord.summary = parseResult.summary;
        uploadRecord.status = 'parsed';
        uploadRecord.processedAt = new Date();

        await uploadRecord.save();

        // Store parsed data for quick access (optimized)
        const parsedDataPromises = parseResult.sheets.map(sheet => {
          const parsedData = new ParsedData({
            upload: uploadRecord._id,
            sheetName: sheet.name,
            rows: sheet.rows.slice(0, 50), // Reduced to 50 rows for speed
            headers: sheet.headers,
            columnTypes: sheet.columnTypes || {},
            summary: sheet.summary || {}
          });
          return parsedData.save();
        });
        
        await Promise.all(parsedDataPromises); // Parallel saves for speed

        // Process complete data (removed queue service - not in specification)
        // Large files are already handled by the parse service with row limits

        res.status(201).json({
          success: true,
          message: 'File uploaded and processed successfully',
          upload: uploadRecord
        });

      } catch (parseError) {
        console.error('Parse error:', parseError);
        
        // Update status to failed
        uploadRecord.status = 'failed';
        uploadRecord.error = parseError.message;
        await uploadRecord.save();

        // Clean up file
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }

        res.status(400).json({
          success: false,
          message: 'Failed to process file',
          error: parseError.message
        });
      }

    } catch (error) {
      console.error('Upload error:', error);
      
      // Clean up file if it exists
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(500).json({
        success: false,
        message: 'Upload failed',
        error: error.message
      });
    }
  }

  /**
   * Get user's uploads with pagination and filtering
   */
  async getUserUploads(req, res) {
    try {
      const startTime = Date.now();
      const userId = req.user._id;
      const {
        page = 1,
        limit = 10,
        search = '',
        status = 'all',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      // Optimized query building
      const query = { user: userId };
      
      if (search) {
        query.originalName = { $regex: search, $options: 'i' };
      }
      
      if (status !== 'all') {
        query.status = status;
      }

      // Pre-calculated values for better performance
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 10;
      const skip = (pageNum - 1) * limitNum;
      const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

      // Parallel optimized queries with lean()
      const [uploads, total] = await Promise.all([
        Upload.find(query)
          .sort(sortObj)
          .skip(skip)
          .limit(limitNum)
          .select('originalName size status createdAt processedAt sheetCount error')
          .lean(),
        Upload.countDocuments(query)
      ]);

      res.json({
        success: true,
        uploads,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });

    } catch (error) {
      console.error('Get uploads error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch uploads',
        error: error.message
      });
    }
  }

  /**
   * Get upload details by ID
   */
  async getUploadById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const upload = await Upload.findOne({ _id: id, user: userId }).select('-path');
      
      if (!upload) {
        return res.status(404).json({
          success: false,
          message: 'Upload not found'
        });
      }

      res.json({
        success: true,
        upload
      });

    } catch (error) {
      console.error('Get upload error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch upload details',
        error: error.message
      });
    }
  }

  /**
   * Get parsed data for specific sheet
   */
  async getParsedData(req, res) {
    try {
      const { id } = req.params;
      const { sheet, limit = 100, offset = 0 } = req.query;
      const userId = req.user._id;

      if (!sheet) {
        return res.status(400).json({
          success: false,
          message: 'Sheet parameter is required'
        });
      }

      // Verify upload ownership
      const upload = await Upload.findOne({ _id: id, user: userId });
      if (!upload) {
        return res.status(404).json({
          success: false,
          message: 'Upload not found'
        });
      }

      // Get parsed data
      const parsedData = await ParsedData.findOne({
        upload: id,
        sheetName: sheet
      });

      if (!parsedData) {
        return res.status(404).json({
          success: false,
          message: 'Parsed data not found for this sheet'
        });
      }

      // Apply pagination
      const startIndex = parseInt(offset);
      const endIndex = startIndex + parseInt(limit);
      const paginatedRows = parsedData.rows.slice(startIndex, endIndex);

      res.json({
        success: true,
        data: {
          sheetName: sheet,
          headers: parsedData.headers,
          columnTypes: parsedData.columnTypes,
          rows: paginatedRows,
          summary: parsedData.summary,
          pagination: {
            offset: startIndex,
            limit: parseInt(limit),
            total: parsedData.rows.length,
            hasMore: endIndex < parsedData.rows.length
          }
        }
      });

    } catch (error) {
      console.error('Get parsed data error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch parsed data',
        error: error.message
      });
    }
  }

  /**
   * Download sheet data in various formats
   */
  async downloadSheet(req, res) {
    try {
      const { id } = req.params;
      const { sheet, format = 'csv', limit } = req.query;
      const userId = req.user._id;

      if (!sheet) {
        return res.status(400).json({
          success: false,
          message: 'Sheet parameter is required'
        });
      }

      // Verify upload ownership
      const upload = await Upload.findOne({ _id: id, user: userId });
      if (!upload) {
        return res.status(404).json({
          success: false,
          message: 'Upload not found'
        });
      }

      // Get parsed data
      const parsedData = await ParsedData.findOne({
        upload: id,
        sheetName: sheet
      });

      if (!parsedData) {
        return res.status(404).json({
          success: false,
          message: 'Parsed data not found for this sheet'
        });
      }

      let data = parsedData.rows;
      if (limit) {
        data = data.slice(0, parseInt(limit));
      }

      // Generate download based on format
      switch (format.toLowerCase()) {
        case 'csv':
          const csv = this.generateCSV(data, parsedData.headers);
          res.setHeader('Content-Type', 'text/csv');
          res.setHeader('Content-Disposition', `attachment; filename="${sheet}.csv"`);
          res.send(csv);
          break;

        case 'json':
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Content-Disposition', `attachment; filename="${sheet}.json"`);
          res.json({
            sheetName: sheet,
            headers: parsedData.headers,
            columnTypes: parsedData.columnTypes,
            data: data,
            exportedAt: new Date().toISOString()
          });
          break;

        default:
          res.status(400).json({
            success: false,
            message: 'Unsupported format. Use csv or json.'
          });
      }

    } catch (error) {
      console.error('Download error:', error);
      res.status(500).json({
        success: false,
        message: 'Download failed',
        error: error.message
      });
    }
  }

  /**
   * Delete upload and associated data
   */
  async deleteUpload(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const upload = await Upload.findOne({ _id: id, user: userId });
      if (!upload) {
        return res.status(404).json({
          success: false,
          message: 'Upload not found'
        });
      }

      // Delete file from filesystem
      if (upload.path && fs.existsSync(upload.path)) {
        fs.unlinkSync(upload.path);
      }

      // Delete parsed data
      await ParsedData.deleteMany({ upload: id });

      // Delete upload record
      await Upload.findByIdAndDelete(id);

      res.json({
        success: true,
        message: 'Upload deleted successfully'
      });

    } catch (error) {
      console.error('Delete upload error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete upload',
        error: error.message
      });
    }
  }

  /**
   * Get upload statistics for user
   */
  async getUploadStats(req, res) {
    try {
      const userId = req.user._id;

      const stats = await Upload.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: null,
            totalUploads: { $sum: 1 },
            totalSize: { $sum: '$size' },
            avgSize: { $avg: '$size' },
            statusCounts: {
              $push: '$status'
            }
          }
        }
      ]);

      const statusCounts = {};
      if (stats.length > 0) {
        stats[0].statusCounts.forEach(status => {
          statusCounts[status] = (statusCounts[status] || 0) + 1;
        });
      }

      // Get recent activity
      const recentUploads = await Upload.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('originalName status createdAt size')
        .lean();

      res.json({
        success: true,
        stats: {
          totalUploads: stats[0]?.totalUploads || 0,
          totalSize: stats[0]?.totalSize || 0,
          avgSize: Math.round(stats[0]?.avgSize || 0),
          statusCounts,
          recentUploads
        }
      });

    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch statistics',
        error: error.message
      });
    }
  }

  /**
   * Generate CSV from data
   */
  generateCSV(data, headers) {
    if (!data || data.length === 0) return '';

    const csvHeaders = headers.join(',');
    const csvRows = data.map(row => 
      headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        
        // Escape quotes and wrap in quotes if necessary
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      }).join(',')
    );

    return [csvHeaders, ...csvRows].join('\n');
  }
}

// Create middleware function for multer
const uploadMiddleware = upload.single('file');

// Create controller instance
const controller = new EnhancedUploadController();

// Export controller methods with multer middleware
module.exports = {
  uploadAndProcess: [uploadMiddleware, controller.uploadAndProcess.bind(controller)],
  uploadFromURL: controller.uploadFromURL.bind(controller),
  getUserUploads: controller.getUserUploads.bind(controller),
  getUploadById: controller.getUploadById.bind(controller),
  getParsedData: controller.getParsedData.bind(controller),
  downloadSheet: controller.downloadSheet.bind(controller),
  deleteUpload: controller.deleteUpload.bind(controller),
  getUploadStats: controller.getUploadStats.bind(controller)
};
