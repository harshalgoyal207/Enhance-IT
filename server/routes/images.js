const express = require('express');
const { enhanceImages, getHistory, deleteHistoryItem } = require('../controllers/images');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/enhance', protect, enhanceImages);
router.get('/history', protect, getHistory);
router.delete('/history/:id', protect, deleteHistoryItem);

module.exports = router;
