const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/authMiddleware');

const DB_PATH = path.join(__dirname, '../data/media.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, '../data'))) {
  fs.mkdirSync(path.join(__dirname, '../data'));
}

// Helper to read from "DB"
const readDB = () => {
  if (!fs.existsSync(DB_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch (e) {
    return [];
  }
};

// Helper to write to "DB"
const saveDB = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
};

// Configure multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Get all media mappings
router.get('/', async (req, res) => {
  try {
    const mediaData = readDB();
    const map = {};
    mediaData.forEach(m => { map[m.key] = m; });
    res.status(200).json({ list: mediaData, map });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload/Replace media by key
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    const { key, type } = req.body;
    if (!req.file || !key) {
      return res.status(400).json({ message: 'File and key are required' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    let mediaData = readDB();

    // Find existing media by key
    let mediaIndex = mediaData.findIndex(m => m.key === key);
    
    if (mediaIndex !== -1) {
      // Remove old file if it was an upload
      const oldUrl = mediaData[mediaIndex].url;
      if (oldUrl.startsWith('/uploads')) {
        const oldPath = path.join(__dirname, '../', oldUrl);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      mediaData[mediaIndex].url = fileUrl;
      mediaData[mediaIndex].type = type || mediaData[mediaIndex].type;
      
      saveDB(mediaData);
      res.status(200).json({ message: 'Media updated successfully', media: mediaData[mediaIndex] });
    } else {
      const newMedia = { 
        id: Date.now().toString(), 
        key, 
        url: fileUrl, 
        type: type || 'image',
        createdAt: new Date().toISOString()
      };
      mediaData.push(newMedia);
      saveDB(mediaData);
      res.status(200).json({ message: 'Media uploaded successfully', media: newMedia });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete media item
router.delete('/:key', auth, async (req, res) => {
  try {
    const { key } = req.params;
    let mediaData = readDB();
    const index = mediaData.findIndex(m => m.key === key);
    
    if (index === -1) {
        return res.status(404).json({ message: 'Media not found' });
    }

    const media = mediaData[index];
    if (media.url.startsWith('/uploads')) {
        const filePath = path.join(__dirname, '../', media.url);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    mediaData.splice(index, 1);
    saveDB(mediaData);
    res.status(200).json({ message: 'Media deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
