const express = require('express');
const router = express.Router();
const AnalyticsEngine = require('../modules/analytics');

const analytics = new AnalyticsEngine();

// Admin authentication middleware
const adminAuth = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Admin access required' });
  }
};

// System analytics
router.get('/analytics/overview', adminAuth, async (req, res) => {
  try {
    const overview = await analytics.getSystemOverview();
    res.json(overview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User management
router.get('/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Conversation monitoring
router.get('/conversations', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 50, module } = req.query;
    
    const query = module ? { module } : {};
    const conversations = await Conversation.find(query)
      .populate('userId', 'username email')
      .sort({ startedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;