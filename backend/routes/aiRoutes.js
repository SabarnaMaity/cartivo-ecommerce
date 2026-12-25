const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { chatWithAgent } = require('../controllers/aiController');

const router = express.Router();

// Optional JWT auth: Guests can chat & search; logged-in users unlock personal orders; admins unlock store stats
const optionalProtect = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const foundUser = await User.findById(decoded.id).select('-password');
      req.user = foundUser || null;
    } catch (err) {
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
};

router.post('/chat', optionalProtect, chatWithAgent);

module.exports = router;
