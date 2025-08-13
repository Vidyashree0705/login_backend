// routes/candidates.js
const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');

// GET /api/candidates
// Query params: page, pageSize, search

// GET /api/candidates
 router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1; // Default page 1
    const pageSize = parseInt(req.query.pageSize) || 10; // Default 10 per page
    const search = req.query.search || '';

    const skip = (page - 1) * pageSize;

    // Search filter
    const query = search
      ? { name: { $regex: search, $options: 'i' }, deletedAt: null }
      : { deletedAt: null };

    const total = await Candidate.countDocuments(query);
    const candidates = await Candidate.find(query)
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    res.json({
      data: candidates,
      meta: {
        total,
        currentPage: page,
        totalPages: Math.ceil(total / pageSize)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}); 


// POST /api/candidates
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, address, status, createdBy } = req.body;
    if (!name || !phone || !email || !address) {
      return res.status(400).json({ error: 'name, phone, email and address are required' });
    }
    const existing = await Candidate.findOne({ email: email.toLowerCase(), deletedAt: null });
    if (existing) return res.status(409).json({ error: 'Candidate with this email already exists' });

    const candidate = new Candidate({
      name, phone, email, address, status, createdBy
    });
    await candidate.save();
    res.status(201).json(candidate);
  } catch (err) {
    console.error('POST /api/candidates error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/candidates/:id
router.put('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { name, phone, email, address, status } = req.body;
    const candidate = await Candidate.findById(id);
    if (!candidate || candidate.deletedAt) return res.status(404).json({ error: 'Candidate not found' });

    // if email changed, ensure uniqueness
    if (email && email.toLowerCase() !== candidate.email) {
      const other = await Candidate.findOne({ email: email.toLowerCase(), deletedAt: null });
      if (other) return res.status(409).json({ error: 'Another candidate already uses this email' });
    }

    candidate.name = name ?? candidate.name;
    candidate.phone = phone ?? candidate.phone;
    candidate.email = email ? email.toLowerCase() : candidate.email;
    candidate.address = address ?? candidate.address;
    candidate.status = status ?? candidate.status;
    candidate.updatedAt = new Date();

    await candidate.save();
    res.json(candidate);
  } catch (err) {
    console.error('PUT /api/candidates/:id error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE (soft) /api/candidates/:id
// Soft delete candidate by setting deletedAt timestamp
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    console.log('Deleting candidate with id:', id);

    const candidate = await Candidate.findById(id);
    if (!candidate) {
      console.log('Candidate not found');
      return res.status(404).json({ error: 'Candidate not found' });
    }

    if (candidate.deletedAt) {
      console.log('Candidate already deleted');
      return res.status(404).json({ error: 'Candidate already deleted' });
    }

    candidate.deletedAt = new Date();
    await candidate.save();
    console.log('Candidate deleted successfully');
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/candidates/:id error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
