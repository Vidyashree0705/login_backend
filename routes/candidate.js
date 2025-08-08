require('dotenv').config();
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Candidate = require('../models/Candidate');
const authenticateToken = require('../middleware/authMiddleware');

// Use secrets from .env
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET;

router.post('/add', authenticateToken, async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    // Get the token from the Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Remove "Bearer "
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Store exactly the token that was used
    const newCandidate = new Candidate({
      name,
      email,
      phone,
      refreshToken: token
    });

    await newCandidate.save();

    res.status(201).json({
      message: 'Candidate added successfully',
      candidate: newCandidate
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});


// ✅ Get paginated candidate list & store same token
router.get('/list', authenticateToken, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  try {
    // Get token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // remove "Bearer "

    if (token) {
      // Store the same token in all candidates (or you can filter by user)
      await Candidate.updateMany({}, { $set: { refreshToken: token } });
    }

    const candidates = await Candidate.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Candidate.countDocuments();

    res.status(200).json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: candidates
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
});

// ✅ Refresh token route
router.post('/refresh-token', async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token required' });
  }

  try {
    const candidate = await Candidate.findOne({ refreshToken });
    if (!candidate) {
      return res.status(403).json({ error: 'Invalid refresh token' });
    }

    jwt.verify(refreshToken, JWT_REFRESH_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ error: 'Invalid or expired refresh token' });
      }

      const accessToken = jwt.sign(
        { id: candidate._id },
        JWT_SECRET,
        { expiresIn: '15m' }
      );

      res.json({ accessToken });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;      