const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');
const authenticateToken = require('../middleware/authMiddleware'); // ✅ Import middleware

// ✅ Protect this route
router.post('/add', authenticateToken, async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const newCandidate = new Candidate({ name, email, phone });
    await newCandidate.save();

    res.status(201).json({ message: 'Candidate added successfully', candidate: newCandidate });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET: Paginated list of candidates (auth required)
router.get('/list', authenticateToken, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  try {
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
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
});



module.exports = router;
