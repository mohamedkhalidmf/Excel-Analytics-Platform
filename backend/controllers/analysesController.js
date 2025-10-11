const Analysis = require('../models/Analysis');
const fs = require('fs');
const path = require('path');

exports.createAnalysis = async (req, res) => {
  try {
    const { upload, sheetName, chartType, xField, yField, config, imageData } = req.body;

    // Save image if provided (imageData is data URL "data:image/png;base64,...")
    let imagePath = null;
    if (imageData) {
      const matches = imageData.match(/^data:(image\/png);base64,(.+)$/);
      if (matches) {
        const ext = 'png';
        const base64Data = matches[2];
        const filename = `analysis-${Date.now()}-${Math.round(Math.random()*1e9)}.${ext}`;
        const outPath = path.join(__dirname, '..', 'uploads', 'analyses');
        if (!fs.existsSync(outPath)) fs.mkdirSync(outPath, { recursive: true });
        const full = path.join(outPath, filename);
        fs.writeFileSync(full, Buffer.from(base64Data, 'base64'));
        imagePath = `/uploads/analyses/${filename}`; // serve statically (ensure express.static serves uploads)
      }
    }

    const analysis = await Analysis.create({
      user: req.user._id,
      upload,
      sheetName,
      chartType,
      xField,
      yField,
      config,
      imagePath
    });

    res.status(201).json({ analysis });
  } catch (err) {
    console.error('createAnalysis error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.listAnalyses = async (req, res) => {
  try {
    const startTime = Date.now();
    
    // Optimized query with lean() and limited fields
    const items = await Analysis.find({ user: req.user._id })
      .select('upload sheetName chartType xField yField createdAt imagePath')
      .sort({ createdAt: -1 })
      .lean();
    
    const responseTime = Date.now() - startTime;
    console.log(`📊 Analyses query: ${responseTime}ms`);
    
    res.json({ analyses: items });
  } catch (err) {
    console.error('listAnalyses error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAnalysis = async (req, res) => {
  const a = await Analysis.findById(req.params.id);
  if (!a) return res.status(404).json({ message: 'Not found' });
  if (!a.user.equals(req.user._id)) return res.status(403).json({ message: 'Forbidden' });
  res.json({ analysis: a });
};

exports.getAnalysisImage = async (req, res) => {
  const a = await Analysis.findById(req.params.id);
  if (!a) return res.status(404).json({ message: 'Not found' });
  if (!a.user.equals(req.user._id)) return res.status(403).json({ message: 'Forbidden' });
  if (!a.imagePath) return res.status(404).json({ message: 'No image saved' });

  const full = path.join(__dirname, '..', a.imagePath);
  if (!fs.existsSync(full)) return res.status(404).json({ message: 'Image file missing' });
  res.sendFile(full);
};

exports.deleteAnalysis = async (req, res) => {
  try {
    const a = await Analysis.findById(req.params.id);
    if (!a) return res.status(404).json({ message: 'Not found' });
    if (!a.user.equals(req.user._id)) return res.status(403).json({ message: 'Forbidden' });

    // Delete image from disk if it exists
    if (a.imagePath) {
      const fs = require('fs');
      const path = require('path');
      const full = path.join(__dirname, '..', a.imagePath);
      if (fs.existsSync(full)) {
        fs.unlinkSync(full);
      }
    }

    await a.deleteOne();
    res.json({ success: true, message: 'Analysis deleted successfully' });
  } catch (err) {
    console.error('deleteAnalysis error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteAllAnalyses = async (req, res) => {
  try {
    // delete only the logged-in user's analyses
    const analyses = await Analysis.find({ user: req.user._id });

    for (const a of analyses) {
      if (a.imagePath) {
        const fs = require('fs');
        const path = require('path');
        const full = path.join(__dirname, '..', a.imagePath);
        if (fs.existsSync(full)) {
          fs.unlinkSync(full);
        }
      }
      await a.deleteOne();
    }

    res.json({ success: true, message: 'All analyses deleted successfully' });
  } catch (err) {
    console.error('deleteAllAnalyses error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

