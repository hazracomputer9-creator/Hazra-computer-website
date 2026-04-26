const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/authMiddleware');

// In-memory data store for the simple backend
let galleryData = [];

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

const upload = multer({ storage });

// Get all gallery items, optionally filter by category
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let items = [...galleryData];
    if (category && category !== 'All') {
      items = items.filter(i => i.category === category);
    }
    // Sort logic is not exact but good enough
    items.reverse();
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload new gallery item
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    const { title, category, type } = req.body;
    if (!req.file || !title || !category) {
      return res.status(400).json({ message: 'File, title, and category are required' });
    }

    const item = {
      _id: Date.now().toString(),
      title,
      category,
      path: `/uploads/${req.file.filename}`,
      type: type || 'image',
      createdAt: new Date()
    };
    
    galleryData.push(item);
    
    res.status(201).json({ message: 'Added to gallery successfully', item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete gallery item
router.delete('/:id', auth, async (req, res) => {
  try {
    const itemIndex = galleryData.findIndex(i => i._id === req.params.id);
    if (itemIndex === -1) return res.status(404).json({ message: 'Not found' });
    
    const item = galleryData[itemIndex];
    const filePath = path.join(__dirname, '../', item.path);
    if (fs.existsSync(filePath) && item.path.startsWith('/uploads')) {
      fs.unlinkSync(filePath);
    }
    
    galleryData.splice(itemIndex, 1);
    res.status(200).json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
