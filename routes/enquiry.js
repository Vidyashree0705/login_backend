const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');
const authenticateToken = require('../middleware/authMiddleware');

// POST: Submit enquiry (auth required)
router.post('/', authenticateToken, async (req, res) => {
  const { name, companyName, email, phone } = req.body;

  if (!name || !companyName || !email || !phone) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Get the token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Remove "Bearer "

    // Store the exact token used for authentication
    const newEnquiry = new Enquiry({
      name,
      companyName,
      email,
      phone,
      refreshToken: token
    });

    await newEnquiry.save();
    res.status(201).json({ message: 'Enquiry submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit enquiry' });
  }
});

// GET: Get all enquiries with pagination (auth required)
router.get('/', authenticateToken, async (req, res) => {
  const page = parseInt(req.query.page) || 1; // Default: page 1
  const limit = parseInt(req.query.limit) || 10; // Default: 10 records per page
  const skip = (page - 1) * limit;

  try {
    // Get token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    // Store the token in all fetched enquiries (if required)
    // Or just save it for a specific enquiry based on your logic
    if (token) {
      await Enquiry.updateMany({}, { $set: { refreshToken: token } });
    }

    const enquiries = await Enquiry.find()
      .sort({ createdAt: -1 }) // latest first
      .skip(skip)
      .limit(limit);

    const total = await Enquiry.countDocuments();

    res.json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: enquiries
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch enquiries' });
  }
});

module.exports = router;
