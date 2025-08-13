const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry'); // adjust path if needed

// POST - create enquiry
router.post('/', async (req, res) => {
  try {
    console.log('Received body:', req.body); // 👈 see what frontend sends
    const enquiry = new Enquiry(req.body);
    await enquiry.save();
    res.status(201).json({ message: 'Enquiry saved successfully', enquiry });
  } catch (error) {
    console.error('Error saving enquiry:', error);
    res.status(500).json({ message: 'Error saving enquiry', error });
  }
});

router.get('/', async (req, res) => {
  try {
    const enquiries = await Enquiry.find(); // Or equivalent SQL query
    res.json(enquiries); // Should return array
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});





module.exports = router; // ✅ must export router
