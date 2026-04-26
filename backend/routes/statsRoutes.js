const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');

// Get stats
router.get('/', auth, async (req, res) => {
  try {
    res.status(200).json({
      totalImages: 0,
      totalVideos: 0,
      totalUploads: 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
